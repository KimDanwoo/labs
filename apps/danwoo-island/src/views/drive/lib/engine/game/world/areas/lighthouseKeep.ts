import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TAU } from '@views/drive/lib/engine/game/utilities/maths';
import { createParts, seededRandom } from '@views/drive/lib/engine/game/world/islandGeometry';
import { fixedLandmark, HERO_LIGHTHOUSE } from '@views/drive/lib/engine/game/world/islandLandmarks';
import { type IslandModelKey, islandModelGeometry } from '@views/drive/lib/engine/game/world/islandModels';

const PALETTE = 'palette';
const LAMP_GLOW = 'emissiveOrangeRadialGradient';
const RING = { count: 11, radius: 2.7, jitter: 0.25, scale: [0.5, 0.85], seed: 7 } as const;
const RING_ROCKS: readonly IslandModelKey[] = ['tropicalRockCluster', 'tropicalRockFlat'];
const ROCK_SINK = 0.12;
const DESK = {
  top: [1.3, 0.08, 0.7],
  height: 0.92,
  leg: 0.08,
  inset: [0.56, 0.27],
  collider: [1.3, 0.95, 0.7],
} as const;
const BOOK = {
  cover: [0.78, 0.03, 0.54],
  page: [0.36, 0.03, 0.5],
  fold: 0.07,
  spread: 0.19,
  ribbon: [0.03, 0.01, 0.3],
} as const;
const INK = { radius: 0.06, height: 0.09, at: [0.46, 0.18] } as const;
const QUILL = { from: [0.46, 0.18], to: [0.6, 0.08], rise: 0.32, radius: 0.012 } as const;
const STOOL = { radius: 0.22, height: 0.5, back: -0.62 } as const;
const DESK_SCALE = 1.4;
const BEACON = { height: 10.75, radius: 1.2, depth: 0.85, sides: 16 } as const;

function rockMatrix(index: number, random: () => number): THREE.Matrix4 {
  const angle = (index / RING.count) * TAU + random() * RING.jitter;
  const radius = RING.radius + random() * RING.jitter;
  const [smallest, largest] = RING.scale;
  const scale = smallest + random() * (largest - smallest);
  return new THREE.Matrix4()
    .makeTranslation(Math.cos(angle) * radius, -ROCK_SINK, Math.sin(angle) * radius)
    .multiply(new THREE.Matrix4().makeRotationY(random() * TAU))
    .scale(new THREE.Vector3().setScalar(scale));
}

export function heroLighthouse(): THREE.Group {
  const tower = fixedLandmark(HERO_LIGHTHOUSE, new THREE.Vector3(), new THREE.Quaternion());
  tower.userData.preventFrustum = true;
  return tower;
}

export function rockRing(): THREE.Mesh {
  const random = seededRandom(RING.seed);
  const pieces = Array.from({ length: RING.count }, (_, index) =>
    islandModelGeometry(RING_ROCKS[index % RING_ROCKS.length] ?? 'tropicalRockFlat', {
      matrix: rockMatrix(index, random),
    }),
  );
  const geometry = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  if (!geometry) throw new Error('등대 둘레 바위를 합치지 못했어요.');
  const ring = new THREE.Mesh(geometry, getGame().materials.get(PALETTE));
  ring.name = 'lighthouseRocks';
  ring.castShadow = true;
  ring.receiveShadow = true;
  return ring;
}

export function keeperDesk(): THREE.Group {
  const parts = createParts();
  const [, thickness] = DESK.top;
  const tableTop = DESK.height - thickness / 2;
  parts.box('wood', DESK.top, { position: [0, tableTop, 0] });
  const [legX, legZ] = DESK.inset;
  const legHeight = DESK.height - thickness;
  for (const [x, z] of [
    [legX, legZ],
    [-legX, legZ],
    [legX, -legZ],
    [-legX, -legZ],
  ] as const) {
    parts.box('woodDark', [DESK.leg, legHeight, DESK.leg], { position: [x, legHeight / 2, z] });
  }
  const bookBase = DESK.height + BOOK.cover[1] / 2;
  parts.box('bunting2', BOOK.cover, { position: [0, bookBase, 0] });
  for (const side of [1, -1]) {
    parts.box('paperBoard', BOOK.page, {
      position: [side * BOOK.spread, bookBase + BOOK.page[1], 0],
      rotation: [0, 0, side * BOOK.fold],
    });
  }
  parts.box('bunting3', BOOK.ribbon, { position: [0, bookBase + BOOK.page[1] * 2, BOOK.ribbon[2] / 2] });
  const [inkX, inkZ] = INK.at;
  parts.prism('iron', INK.radius, INK.radius, INK.height, { position: [inkX, DESK.height + INK.height / 2, inkZ] });
  parts.rod(
    'paperEdge',
    QUILL.radius,
    [QUILL.from[0], DESK.height + INK.height, QUILL.from[1]],
    [QUILL.to[0], DESK.height + QUILL.rise, QUILL.to[1]],
  );
  parts.prism('woodDark', STOOL.radius, STOOL.radius, STOOL.height, { position: [0, STOOL.height / 2, STOOL.back] });
  const desk = parts.build(new THREE.Matrix4().makeScale(DESK_SCALE, DESK_SCALE, DESK_SCALE));
  desk.name = 'keeperDeskPhysicalFixed';
  const cuboid = new THREE.Object3D();
  cuboid.name = 'cuboid';
  cuboid.scale.set(...DESK.collider).multiplyScalar(DESK_SCALE);
  cuboid.position.y = cuboid.scale.y / 2;
  desk.add(cuboid);
  return desk;
}

export function beacon(): THREE.Mesh {
  const { height, radius, depth, sides } = BEACON;
  const geometry = new THREE.CylinderGeometry(radius, radius, depth, sides, 1, true);
  const lamp = new THREE.Mesh(geometry, getGame().materials.get(LAMP_GLOW));
  lamp.name = 'lighthouseBeacon';
  lamp.position.y = height;
  return lamp;
}
