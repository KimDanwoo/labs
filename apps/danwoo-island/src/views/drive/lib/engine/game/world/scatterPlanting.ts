import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  islandModelGeometry,
  islandModelMesh,
  type IslandModelKey,
} from '@views/drive/lib/engine/game/world/islandModels';
import { IslandTrees, JUNGLE_SPECIES, mixGroves, PALM } from '@views/drive/lib/engine/game/world/islandTrees';
import { swapIslandWide } from '@views/drive/lib/engine/game/world/islandWideSwap';
import { ISLAND_SCATTER, type ScatterPlacement } from '@views/drive/lib/engine/game/world/layout/islandScatter';

const SHORE_ROCKS: readonly IslandModelKey[] = ['tropicalRockSmall', 'tropicalRockCluster', 'tropicalRockFlat'];
const ROCK_SINK = 0.2;

const SCATTERED_MODELS = {
  poleLightsModel: ISLAND_SCATTER.lights,
  lanternsModel: ISLAND_SCATTER.lanterns,
} as const satisfies Record<string, readonly ScatterPlacement[]>;

const LANTERN_REST_HEIGHT = 0.5;
const REST_HEIGHTS: Partial<Record<string, number>> = { lanternsModel: LANTERN_REST_HEIGHT };

function placedObject(
  template: THREE.Object3D,
  [x, z, rotation, scale]: ScatterPlacement,
  height: number = template.position.y,
): THREE.Object3D {
  const object = template.clone();
  object.position.set(x, height, z);
  object.rotation.set(0, rotation, 0);
  object.scale.copy(template.scale).multiplyScalar(scale);
  object.updateMatrixWorld(true);
  return object;
}

function references(placements: readonly ScatterPlacement[]): THREE.Object3D[] {
  return placements.map((placement) => placedObject(new THREE.Object3D(), placement));
}

export function replantScatteredModels(): void {
  const game = getGame();
  for (const [name, placements] of Object.entries(SCATTERED_MODELS)) {
    const { scene } = game.model(name);
    const template = scene.children[0];
    if (!template) throw new Error(`${name}에 복제할 원본이 없어요.`);
    for (const child of [...scene.children]) child.removeFromParent();
    scene.add(...placements.map((placement) => placedObject(template, placement, REST_HEIGHTS[name])));
  }
}

export function plantScatteredTrees(): IslandTrees {
  return new IslandTrees([
    { species: PALM, references: references(ISLAND_SCATTER.palms) },
    ...mixGroves(JUNGLE_SPECIES, references(ISLAND_SCATTER.jungle)),
  ]);
}

export function plumeriaSpots(): THREE.Vector3[] {
  const groves = mixGroves(JUNGLE_SPECIES, references(ISLAND_SCATTER.jungle));
  return groves
    .filter(({ species }) => species.model === 'plumeriaTree')
    .flatMap((grove) =>
      grove.references.map(({ position, scale }) => new THREE.Vector3(position.x, scale.y, position.z)),
    );
}

interface PlacedRock {
  readonly model: IslandModelKey;
  readonly matrix: THREE.Matrix4;
  readonly mesh: THREE.Mesh;
}

function rockMatrix([x, z, rotation, scale]: ScatterPlacement): THREE.Matrix4 {
  return new THREE.Matrix4()
    .makeTranslation(x, -ROCK_SINK, z)
    .multiply(new THREE.Matrix4().makeRotationY(rotation))
    .scale(new THREE.Vector3().setScalar(scale));
}

function islandRocks(model: IslandModelKey, rocks: readonly PlacedRock[]): THREE.InstancedMesh | null {
  const [first] = rocks;
  if (!first) return null;
  const mesh = new THREE.InstancedMesh(islandModelGeometry(model), first.mesh.material, rocks.length);
  for (const [index, { matrix }] of rocks.entries()) mesh.setMatrixAt(index, matrix);
  mesh.computeBoundingSphere();
  mesh.name = model;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function placeShoreRocks(): void {
  const { objects, scene } = getGame();
  const placed: PlacedRock[] = [];
  ISLAND_SCATTER.rocks.forEach((placement, index) => {
    const model = SHORE_ROCKS[index % SHORE_ROCKS.length] ?? 'tropicalRockSmall';
    const matrix = rockMatrix(placement);
    const mesh = islandModelMesh(model, matrix);
    const points = mesh.geometry.attributes.position?.array;
    if (!(points instanceof Float32Array)) return;
    objects.add({ model: mesh }, { type: 'fixed', colliders: [{ shape: 'hull', parameters: [points] }] });
    placed.push({ model, matrix, mesh });
  });
  const island = SHORE_ROCKS.map((model) =>
    islandRocks(
      model,
      placed.filter((rock) => rock.model === model),
    ),
  ).filter((mesh) => mesh !== null);
  scene.add(...island);
  swapIslandWide(
    placed.map(({ mesh }) => mesh),
    island,
  );
}
