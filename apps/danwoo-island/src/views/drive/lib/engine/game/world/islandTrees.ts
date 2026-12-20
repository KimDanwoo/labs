import { alea } from 'seedrandom';
import { attribute, color, Fn, positionLocal, select, sin, texture, uniform, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { groupByCell } from '@views/drive/lib/engine/game/world/cullCells';
import { ISLAND_COLORS, PALETTE_SLOTS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { islandModelGeometry, type IslandModelKey } from '@views/drive/lib/engine/game/world/islandModels';
import { swapIslandWide } from '@views/drive/lib/engine/game/world/islandWideSwap';
import { clusteredGeometry, UNDERSIDE_LIMIT, withoutUndersides } from '@views/drive/lib/engine/game/world/treeLod';
import { canopyCover, propCover, thinnedVisibility } from '@views/drive/lib/engine/game/world/vehicleSeeThrough';

interface TreeSpecies {
  readonly model: IslandModelKey;
  readonly trunkRadius: number;
  readonly baseOffsetX: number;
  readonly swayStart: number;
  readonly scaleRange: readonly [number, number];
  readonly overviewShare: Record<QualityLevel, number>;
}

type TreeLods = Record<QualityLevel, THREE.BufferGeometry>;

interface PlantedTree {
  readonly tree: THREE.Object3D;
  readonly matrix: THREE.Matrix4;
}

interface Stand {
  readonly species: TreeSpecies;
  readonly material: MeshDefaultMaterial;
}

interface TreeGrove {
  readonly species: TreeSpecies;
  readonly references: readonly THREE.Object3D[];
}

const TRUNK_HALF_HEIGHT = 2.5;
const SWAY = { wind: 0.35, flutter: 0.06, flutterSpeed: 1.7, curve: 1.5 } as const;
const SWAY_MARGIN = 0.5;
const LEAF_SLOTS = { deep: 9, light: 12 } as const;
const LEAF_COLORS = { deep: ISLAND_COLORS.leafDeep, light: ISLAND_COLORS.leafBright } as const;
const OVERVIEW_CELL_SIZES = [0.05, 0.075, 0.1, 0.15, 0.2, 0.3, 0.4];
const BROADLEAF_SHARE = { [QUALITY.high]: 0.12, [QUALITY.low]: 0.12 } as const;

export const PALM: TreeSpecies = {
  model: 'palmTree',
  trunkRadius: 0.26,
  baseOffsetX: 0.9,
  swayStart: 1.5,
  scaleRange: [1.1, 1.35],
  overviewShare: { [QUALITY.high]: 1, [QUALITY.low]: 0.3 },
};

export const JUNGLE_SPECIES: readonly TreeSpecies[] = [
  {
    model: 'bananaTree',
    trunkRadius: 0.3,
    baseOffsetX: 0,
    swayStart: 1.2,
    scaleRange: [1.05, 1.3],
    overviewShare: BROADLEAF_SHARE,
  },
  {
    model: 'monsteraClump',
    trunkRadius: 0.3,
    baseOffsetX: 0,
    swayStart: 0.4,
    scaleRange: [1, 1.25],
    overviewShare: BROADLEAF_SHARE,
  },
  {
    model: 'plumeriaTree',
    trunkRadius: 0.3,
    baseOffsetX: 0,
    swayStart: 2,
    scaleRange: [1.1, 1.35],
    overviewShare: BROADLEAF_SHARE,
  },
];

export function mixGroves(species: readonly TreeSpecies[], references: readonly THREE.Object3D[]): TreeGrove[] {
  const random = alea('islandTrees');
  const picks = references.map(() => Math.floor(random() * species.length));
  return species.map((kind, index) => ({
    species: kind,
    references: references.filter((_, reference) => picks[reference] === index),
  }));
}

function speciesGeometry({ model, baseOffsetX, swayStart }: TreeSpecies): THREE.BufferGeometry {
  const geometry = islandModelGeometry(model);
  geometry.computeBoundingBox();
  const bottom = geometry.boundingBox?.min.y ?? 0;
  geometry.translate(baseOffsetX, -bottom, 0);
  geometry.computeBoundingBox();

  const positions = geometry.getAttribute('position');
  const top = geometry.boundingBox?.max.y ?? 1;
  const sway = new Float32Array(positions.count);
  for (let index = 0; index < positions.count; index += 1) {
    const height = positions.getY(index);
    sway[index] = THREE.MathUtils.clamp((height - swayStart) / (top - swayStart), 0, 1) ** SWAY.curve;
  }
  geometry.setAttribute('sway', new THREE.BufferAttribute(sway, 1));
  return geometry;
}

function trimmed(geometry: THREE.BufferGeometry, level: QualityLevel): THREE.BufferGeometry {
  const { index } = geometry;
  if (!index) return geometry;
  const lean = new THREE.BufferGeometry();
  for (const [name, attribute] of Object.entries(geometry.attributes)) lean.setAttribute(name, attribute);
  lean.setIndex(withoutUndersides(index.array, geometry.getAttribute('position').array, UNDERSIDE_LIMIT[level]));
  lean.boundingBox = geometry.boundingBox;
  return lean;
}

function overviewVariant(geometry: THREE.BufferGeometry, share: number): THREE.BufferGeometry {
  const isWhole = share >= 1;
  if (isWhole) return geometry;
  return clusteredGeometry(geometry, { cellSizes: OVERVIEW_CELL_SIZES, share, slots: PALETTE_SLOTS });
}

function plantedMatrix(
  tree: THREE.Object3D,
  [min, max]: TreeSpecies['scaleRange'],
  random: () => number,
): THREE.Matrix4 {
  const scale = THREE.MathUtils.lerp(min, max, random());
  return tree.matrix.clone().multiply(new THREE.Matrix4().makeScale(scale, scale, scale));
}

function addTrunkColliders(references: readonly THREE.Object3D[], radius: number): void {
  const game = getGame();
  for (const tree of references) {
    game.objects.add(null, {
      type: 'fixed',
      position: tree.position.clone().add(new THREE.Vector3(0, TRUNK_HALF_HEIGHT, 0)),
      rotation: tree.quaternion,
      friction: 0.7,
      sleeping: true,
      colliders: [{ shape: 'cylinder', parameters: [TRUNK_HALF_HEIGHT, radius], category: 'object' }],
      onCollision: (force, position) => game.audio.groups.get('hitDefault')?.playRandomNext(force, position),
    });
  }
}

export class IslandTrees {
  seeThroughMultiplier = 1;
  readonly #seeThroughRatio = uniform(1);
  readonly #cells: { mesh: THREE.InstancedMesh; lods: TreeLods }[] = [];

  constructor(groves: readonly TreeGrove[]) {
    const game = getGame();
    const material = this.#material();
    for (const grove of groves.filter(({ references }) => references.length > 0)) this.#plant(grove, material);
    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.islandTrees);
    game.quality.events.on('change', (level) => {
      for (const { mesh, lods } of this.#cells) mesh.geometry = lods[level];
    });
  }

  #plant({ species, references }: TreeGrove, material: MeshDefaultMaterial): void {
    const { scene } = getGame();
    const geometry = speciesGeometry(species);
    const variants: TreeLods = {
      [QUALITY.high]: trimmed(geometry, QUALITY.high),
      [QUALITY.low]: trimmed(geometry, QUALITY.low),
    };
    const random = alea(species.model);
    const planted = references.map((tree) => ({ tree, matrix: plantedMatrix(tree, species.scaleRange, random) }));
    const grove = { species, material };
    const cells = groupByCell(planted, ({ tree }) => [tree.position.x, tree.position.z]).map((trees) =>
      this.#stand(grove, variants, trees),
    );
    const overview: TreeLods = {
      [QUALITY.high]: overviewVariant(variants[QUALITY.high], species.overviewShare[QUALITY.high]),
      [QUALITY.low]: overviewVariant(variants[QUALITY.low], species.overviewShare[QUALITY.low]),
    };
    const island = this.#stand(grove, overview, planted);
    scene.add(...cells, island);
    swapIslandWide(cells, [island]);
    addTrunkColliders(references, species.trunkRadius);
  }

  #stand({ species, material }: Stand, lods: TreeLods, trees: readonly PlantedTree[]): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(lods[getGame().quality.level], material, trees.length);
    for (const [index, { matrix }] of trees.entries()) mesh.setMatrixAt(index, matrix);
    mesh.computeBoundingSphere();
    if (mesh.boundingSphere) mesh.boundingSphere.radius += SWAY_MARGIN;
    mesh.name = species.model;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.#cells.push({ mesh, lods });
    return mesh;
  }

  #material(): MeshDefaultMaterial {
    const game = getGame();
    const sway = attribute('sway', 'float');
    const slot = uv().x.mul(PALETTE_SLOTS).floor();
    const isLeaf = slot.equal(LEAF_SLOTS.light).or(slot.equal(LEAF_SLOTS.deep));
    const alphaNode = thinnedVisibility(select(isLeaf, canopyCover(this.#seeThroughRatio), propCover()));
    const paletteColor = texture(game.texture('paletteTexture')).rgb;
    const colorNode = select(
      slot.equal(LEAF_SLOTS.light),
      color(LEAF_COLORS.light).rgb,
      select(slot.equal(LEAF_SLOTS.deep), color(LEAF_COLORS.deep).rgb, paletteColor),
    );
    const material = new MeshDefaultMaterial({
      colorNode,
      alphaNode,
      hasWater: false,
    });
    material.positionNode = Fn(() => {
      const wind = game.wind.offsetNode(positionLocal.xz).mul(SWAY.wind);
      const flutter = sin(
        game.ticker.elapsedScaledUniform.mul(SWAY.flutterSpeed).add(positionLocal.x.add(positionLocal.z).mul(0.7)),
      ).mul(SWAY.flutter);
      return positionLocal.add(vec3(wind.x.add(flutter), 0, wind.y.add(flutter)).mul(sway));
    })();
    return material;
  }

  update(): void {
    this.#seeThroughRatio.value = this.seeThroughMultiplier;
  }
}
