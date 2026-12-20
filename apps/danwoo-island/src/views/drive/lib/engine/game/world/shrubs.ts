import { alea } from 'seedrandom';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { attribute, color, float, Fn, hash, mix, positionLocal, positionView, select, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { groupByCell } from '@views/drive/lib/engine/game/world/cullCells';
import { glowTint, leafGlow, litLeafNormal, swayOffset } from '@views/drive/lib/engine/game/world/floraNodes';
import { withInstanced } from '@views/drive/lib/engine/game/world/instancedGeometry';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { swapIslandWide } from '@views/drive/lib/engine/game/world/islandWideSwap';
import { ISLAND_SCATTER, type ScatterPlacement } from '@views/drive/lib/engine/game/world/layout/islandScatter';
import { offPaving } from '@views/drive/lib/engine/game/world/layout/plantingRoom';
import { OWNS_SHADOW } from '@views/drive/lib/engine/game/world/shadowCasters';
import { SHRUB_KIND, shrubGeometries, shrubKind } from '@views/drive/lib/engine/game/world/shrubGeometry';

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const SIZE = { min: 0.95, range: 0.4 } as const;
const WIND_SCALE = 1.1;
const SWAY_MARGIN = 1;
const TINT = { min: 0.88, range: 0.24 } as const;
const PALETTES = [
  { deep: ISLAND_COLORS.leafShadow, light: ISLAND_COLORS.leafMid },
  { deep: ISLAND_COLORS.leafTeal, light: ISLAND_COLORS.leafPale },
  { deep: ISLAND_COLORS.leafOlive, light: ISLAND_COLORS.leafTip },
] as const;
const RAMP = { along: 0.7, across: 0.3 } as const;
const OPAQUE = 0.5;
const STALK_COLOR = ISLAND_COLORS.leafLight;
const RIB = { width: 0.07, lift: 1.28, veins: 6, slant: 1.4, veinWidth: 0.1, veinShade: 0.9 } as const;
const CUT_FADE = { near: 22, far: 55 } as const;
const CUTS = [
  { from: 0.34, rows: 4.4, slant: 0.5, gap: 0.2, start: 0.14, end: 0.9 },
  { from: 0.3, rows: 3.2, slant: 0.9, gap: 0.07, start: 0.1, end: 0.85 },
  { from: 0.13, rows: 9, slant: 1.3, gap: 0.42, start: 0.02, end: 1 },
] as const;

const ARRIVAL_SHRUBS = [
  { kind: SHRUB_KIND.frond, placements: ISLAND_SCATTER.ferns },
  { kind: SHRUB_KIND.monstera, placements: ISLAND_SCATTER.monsteras },
] as const;

interface PlantedShrub {
  readonly placement: ScatterPlacement;
  readonly seed: number;
  readonly kind: number;
  readonly matrix: THREE.Matrix4;
}

type CutKey = keyof (typeof CUTS)[number];

const shrubKindNode = (): FloatNode => attribute('kind', 'float');

function cut(key: CutKey): FloatNode {
  const kind = shrubKindNode();
  const [monstera, fan, frond] = CUTS;
  return select(
    kind.equal(SHRUB_KIND.fan),
    float(fan[key]),
    select(kind.equal(SHRUB_KIND.frond), float(frond[key]), float(monstera[key])),
  );
}

function paletteColor(tone: keyof (typeof PALETTES)[number]): Vec3Node {
  const kind = shrubKindNode();
  const [monstera, fan, frond] = PALETTES;
  return select(
    kind.equal(SHRUB_KIND.fan),
    color(fan[tone]).rgb,
    select(kind.equal(SHRUB_KIND.frond), color(frond[tone]).rgb, color(monstera[tone]).rgb),
  );
}

function leafAlpha(detail: FloatNode): FloatNode {
  const side = uv().x.abs();
  const blade = uv().y;
  const isInBand = blade
    .greaterThan(cut('start'))
    .and(blade.lessThan(cut('end')))
    .and(side.greaterThan(cut('from')));
  const isGap = blade
    .mul(cut('rows'))
    .sub(side.mul(cut('slant')))
    .fract()
    .lessThan(detail.mul(cut('gap')));
  return select(isInBand.and(isGap), float(0), float(1));
}

function leafColor(): Vec3Node {
  const deep = paletteColor('deep');
  const light = paletteColor('light');
  const side = uv().x.abs();
  const blade = uv().y;
  const ramp = blade.clamp(0, 1).mul(RAMP.along).add(side.mul(RAMP.across));
  const base = mix(deep, light, ramp).rgb;
  const rib = side
    .smoothstep(0, RIB.width)
    .oneMinus()
    .mul(RIB.lift - 1)
    .add(1);
  const vein = blade.mul(RIB.veins).sub(side.mul(RIB.slant)).fract().sub(0.5).abs();
  const veined = mix(float(RIB.veinShade), float(1), vein.smoothstep(0, RIB.veinWidth));
  const tint = hash(attribute('seed', 'float')).mul(TINT.range).add(TINT.min);
  const leaf = base.mul(rib).mul(veined).mul(tint);
  return glowTint(select(blade.lessThan(0), color(STALK_COLOR).rgb, leaf), leafGlow());
}

function shrubMaterial(): MeshDefaultMaterial {
  const flora = attribute('flora', 'vec2');
  const material = new MeshDefaultMaterial({
    side: THREE.DoubleSide,
    shadowSide: THREE.DoubleSide,
    colorNode: leafColor(),
    normalNode: litLeafNormal(),
    alphaNode: leafAlpha(positionView.z.negate().smoothstep(CUT_FADE.near, CUT_FADE.far).oneMinus()),
    hasWater: false,
    hasLightBounce: false,
    hasSeeThrough: true,
  });
  material.positionNode = Fn(() => positionLocal.add(swayOffset(positionLocal.xz, flora.x, flora.y, WIND_SCALE)))();
  material.maskShadowNode = leafAlpha(float(1)).greaterThan(OPAQUE);
  return material;
}

function shrubMatrix([x, z, rotation, scale]: ScatterPlacement, random: () => number): THREE.Matrix4 {
  const size = scale * (SIZE.min + random() * SIZE.range);
  return new THREE.Matrix4()
    .makeTranslation(x, 0, z)
    .multiply(new THREE.Matrix4().makeRotationY(rotation))
    .scale(new THREE.Vector3().setScalar(size));
}

function plantShrub(placement: ScatterPlacement, seed: number, kind?: number): PlantedShrub {
  const [x, z] = placement;
  const random = alea(`shrub:${x}:${z}`);
  const roll = random();
  return { placement, seed, kind: kind ?? shrubKind(x, z, roll), matrix: shrubMatrix(placement, random) };
}

function plantAll(placements: readonly ScatterPlacement[]): PlantedShrub[] {
  const chosen = [
    ...placements.map((placement) => ({ placement, kind: undefined })),
    ...ARRIVAL_SHRUBS.flatMap(({ kind, placements: arrival }) => arrival.map((placement) => ({ placement, kind }))),
  ];
  return chosen.map(({ placement, kind }, seed) => plantShrub(placement, seed, kind));
}

function perShrub(
  shrubs: readonly PlantedShrub[],
  value: (shrub: PlantedShrub) => number,
): THREE.InstancedBufferAttribute {
  return new THREE.InstancedBufferAttribute(Float32Array.from(shrubs, value), 1);
}

function withMargin<Mesh extends THREE.Mesh>(mesh: Mesh): Mesh {
  mesh.name = 'shrubs';
  mesh.receiveShadow = true;
  return mesh;
}

function islandMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  shrubs: readonly PlantedShrub[],
): THREE.InstancedMesh {
  const seeded = withInstanced(
    geometry,
    'seed',
    perShrub(shrubs, ({ seed }) => seed),
  );
  const kinded = withInstanced(
    seeded,
    'kind',
    perShrub(shrubs, ({ kind }) => kind),
  );
  const mesh = new THREE.InstancedMesh(kinded, material, shrubs.length);
  for (const [index, { matrix }] of shrubs.entries()) mesh.setMatrixAt(index, matrix);
  mesh.computeBoundingSphere();
  if (mesh.boundingSphere) mesh.boundingSphere.radius += SWAY_MARGIN;
  return withMargin(mesh);
}

function bakedShrub(geometry: THREE.BufferGeometry, { matrix, seed, kind }: PlantedShrub): THREE.BufferGeometry {
  const baked = geometry.clone().applyMatrix4(matrix);
  const { count } = baked.getAttribute('position');
  baked.setAttribute('seed', new THREE.Float32BufferAttribute(new Float32Array(count).fill(seed), 1));
  baked.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(count).fill(kind), 1));
  return baked;
}

function cellMesh(
  geometries: readonly THREE.BufferGeometry[],
  material: THREE.Material,
  shrubs: readonly PlantedShrub[],
): THREE.Mesh | null {
  const parts = shrubs.flatMap((shrub) => {
    const geometry = geometries[shrub.kind];
    return geometry ? [bakedShrub(geometry, shrub)] : [];
  });
  const geometry = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  if (!geometry) return null;
  geometry.computeBoundingSphere();
  if (geometry.boundingSphere) geometry.boundingSphere.radius += SWAY_MARGIN;
  return withMargin(new THREE.Mesh(geometry, material));
}

export class Shrubs {
  readonly #cells: THREE.Mesh[] = [];
  readonly #island: THREE.InstancedMesh[] = [];

  constructor(placements: readonly ScatterPlacement[] = offPaving(ISLAND_SCATTER.bushes)) {
    const { quality, scene } = getGame();
    const planted = plantAll(placements);
    const geometries = shrubGeometries();
    const material = shrubMaterial();
    const cells = groupByCell(planted, ({ placement: [x, z] }) => [x, z]);
    this.#cells.push(...cells.map((shrubs) => cellMesh(geometries, material, shrubs)).filter((mesh) => mesh !== null));
    for (const [kind, geometry] of geometries.entries()) {
      const ofKind = planted.filter((shrub) => shrub.kind === kind);
      if (ofKind.length > 0) this.#island.push(islandMesh(geometry, material, ofKind));
    }
    for (const mesh of this.#cells) mesh.userData[OWNS_SHADOW] = true;
    scene.add(...this.#cells, ...this.#island);
    swapIslandWide(this.#cells, this.#island);
    this.#castShadows(quality.level);
    quality.events.on('change', (level) => this.#castShadows(level));
  }

  #castShadows(level: QualityLevel): void {
    for (const mesh of [...this.#cells, ...this.#island]) mesh.castShadow = level === QUALITY.high;
  }
}
