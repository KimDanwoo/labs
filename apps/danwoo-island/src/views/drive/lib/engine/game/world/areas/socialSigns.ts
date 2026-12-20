import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three/webgpu';

import type { WorldObject } from '@views/drive/lib/engine/game/objectColliders';
import { fillSlot, ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { islandPaletteMaterial } from '@views/drive/lib/engine/game/world/islandModels';
import { canvasMaterial, texturedMesh } from '@views/drive/lib/engine/game/world/islandTextured';
import { meshComponents } from '@views/drive/lib/engine/game/world/meshComponents';

interface SignStyle {
  label: string;
  slot: number;
}

const SLOT = { bamboo: 1, wood: 14 } as const;
const SIGNS = new Map<string, SignStyle>([
  ['gitHub', { label: 'GitHub', slot: 16 }],
  ['twitch', { label: '블로그', slot: 10 }],
  ['youtube', { label: 'SoundCloud', slot: 18 }],
  ['mail', { label: '이력서', slot: 9 }],
  ['x', { label: 'Danwoo Lab', slot: 3 }],
  ['onlyfans', { label: '바람', slot: 8 }],
]);
interface ClusterSpot {
  across: number;
  back: number;
  lift: number;
}
const FRONT = { back: 0, lift: 0 } as const;
const REAR = { back: 1.7, lift: 0.5 } as const;
const CLUSTER_SPOTS = new Map<string, ClusterSpot>([
  ['gitHub', { across: -1.05, ...FRONT }],
  ['youtube', { across: 1.05, ...FRONT }],
  ['mail', { across: -2.1, ...REAR }],
  ['twitch', { across: 0, ...REAR, lift: REAR.lift + 0.25 }],
  ['x', { across: 2.1, ...REAR }],
]);
const CLUSTER = {
  fromFountain: new THREE.Vector3(4.5, 0, -6.2),
  toCamera: new THREE.Vector3(1, 0, 1).normalize(),
  across: new THREE.Vector3(1, 0, -1).normalize(),
  fan: 0.12,
  ground: 0.02,
} as const;
const BOARD = {
  width: 1.5,
  height: 0.62,
  depth: 0.08,
  center: 1.55,
  frame: 0.05,
  postSpan: 0.6,
  postRadius: 0.05,
  postHeight: 2,
  barY: 1.94,
} as const;
const LABEL = { width: 1.3, aspect: 0.5, gap: 0.006 } as const;
const LABEL_COLORS = { plaque: ISLAND_COLORS.paper, ink: ISLAND_COLORS.ink } as const;
const LABEL_CANVAS = { width: 512, height: 256, maxWidth: 460, fontSize: 112 } as const;
const PLAQUE = { inset: 12, height: 184, radius: 28 } as const;
const labelFont = (size: number): string => `700 ${size}px MaruBuri`;
const PLAZA = {
  name: 'Cube133',
  colliders: 'physicalFixed002',
  fountain: 'shellFountainPhysicalFixed',
  centerMinWidth: 2.5,
} as const;
const COLLIDER = /^(cuboid|tube|ball|hull|trimesh)/i;
const PHYSICAL_SUFFIX = /PhysicalDynamic.*$/;

const signName = (object: THREE.Object3D): string => object.name.replace(PHYSICAL_SUFFIX, '');

function labelTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = LABEL_CANVAS.width;
  canvas.height = LABEL_CANVAS.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not supported');
  const x = LABEL_CANVAS.width / 2;
  const y = LABEL_CANVAS.height / 2;
  context.font = labelFont(LABEL_CANVAS.fontSize);
  const fit = Math.min(1, LABEL_CANVAS.maxWidth / context.measureText(label).width);
  context.font = labelFont(Math.floor(LABEL_CANVAS.fontSize * fit));
  context.fillStyle = LABEL_COLORS.plaque;
  context.beginPath();
  context.roundRect(
    PLAQUE.inset,
    y - PLAQUE.height / 2,
    LABEL_CANVAS.width - PLAQUE.inset * 2,
    PLAQUE.height,
    PLAQUE.radius,
  );
  context.fill();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = LABEL_COLORS.ink;
  context.fillText(label, x, y, LABEL_CANVAS.maxWidth);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function signboardGeometry(slot: number, lift: number): THREE.BufferGeometry {
  const { width, height, depth, frame, postSpan, postRadius } = BOARD;
  const center = BOARD.center + lift;
  const barY = BOARD.barY + lift;
  const postHeight = BOARD.postHeight + lift;
  const pieces = [
    fillSlot(
      new THREE.BoxGeometry(width + frame * 2, height + frame * 2, depth * 0.7).translate(0, center, 0),
      SLOT.wood,
    ),
    fillSlot(new THREE.BoxGeometry(width, height, depth).translate(0, center, 0), slot),
    fillSlot(new THREE.CylinderGeometry(postRadius * 0.8, postRadius * 0.8, width + frame * 4, 6), SLOT.bamboo)
      .rotateZ(Math.PI / 2)
      .translate(0, barY, 0),
    ...[-postSpan, postSpan].map((x) =>
      fillSlot(new THREE.CylinderGeometry(postRadius, postRadius, postHeight, 6), SLOT.bamboo).translate(
        x,
        postHeight / 2,
        -depth,
      ),
    ),
  ];
  const geometry = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  if (!geometry) throw new Error('소셜 안내판 형상을 합치지 못했어요.');
  return geometry;
}

function signCollider(): THREE.Object3D {
  const collider = new THREE.Object3D();
  collider.name = 'cuboidSignboard';
  collider.position.set(0, BOARD.postHeight / 2, 0);
  collider.scale.set(BOARD.width + BOARD.frame * 2, BOARD.postHeight, BOARD.depth * 3);
  return collider;
}

function clusterPlacement(
  { across, back }: ClusterSpot,
  fountain: THREE.Vector3,
): { position: THREE.Vector3; yaw: number } {
  const position = fountain
    .clone()
    .add(CLUSTER.fromFountain)
    .addScaledVector(CLUSTER.across, across)
    .addScaledVector(CLUSTER.toCamera, -back);
  const facing = CLUSTER.toCamera.clone().addScaledVector(CLUSTER.across, across * CLUSTER.fan);
  return { position, yaw: Math.atan2(facing.x, facing.z) };
}

function standSign(sign: THREE.Object3D, world: THREE.Vector3, yaw: number): void {
  const parent = sign.parent;
  if (!parent) return;
  world.y = CLUSTER.ground;
  sign.position.copy(parent.worldToLocal(world));
  sign.rotation.set(0, yaw, 0);
  sign.scale.setScalar(1);
  for (const collider of sign.children.filter((child) => COLLIDER.test(child.name))) collider.removeFromParent();
  sign.add(signCollider());
}

export function arrangeSocialSigns(model: THREE.Object3D): void {
  model.updateMatrixWorld(true);
  const fountain = model.getObjectByName(PLAZA.fountain)?.getWorldPosition(new THREE.Vector3());
  if (!fountain) return;
  for (const sign of model.children.filter((child) => SIGNS.has(signName(child)))) {
    const spot = CLUSTER_SPOTS.get(signName(sign));
    const placement = spot
      ? clusterPlacement(spot, fountain)
      : {
          position: sign.getWorldPosition(new THREE.Vector3()),
          yaw: Math.atan2(CLUSTER.toCamera.x, CLUSTER.toCamera.z),
        };
    standSign(sign, placement.position, placement.yaw);
  }
}

export function signLift(name: string): number {
  return CLUSTER_SPOTS.get(name)?.lift ?? 0;
}

const LABEL_FACES = [1, -1] as const;

function labelCard(face: (typeof LABEL_FACES)[number], lift: number): THREE.PlaneGeometry {
  return new THREE.PlaneGeometry(LABEL.width, LABEL.width * LABEL.aspect)
    .rotateY(((1 - face) / 2) * Math.PI)
    .translate(0, BOARD.center + lift, face * (BOARD.depth / 2 + LABEL.gap));
}

function dressSign(mesh: THREE.Mesh, { label, slot }: SignStyle): void {
  const lift = signLift(mesh.name);
  mesh.geometry = signboardGeometry(slot, lift);
  mesh.material = islandPaletteMaterial('gardenLamp');
  const labelMaterial = canvasMaterial(labelTexture(label));
  for (const face of LABEL_FACES) {
    mesh.add(texturedMesh(labelCard(face, lift), labelMaterial, { name: 'steleLabel', castShadow: false }));
  }
}

export function personalizeSocialSigns(items: readonly WorldObject[]): void {
  for (const { visual } of items) {
    const mesh = visual?.object3D;
    if (!(mesh instanceof THREE.Mesh)) continue;
    const style = SIGNS.get(mesh.name);
    if (style) dressSign(mesh, style);
  }
}

export function reshapeSocialPlaza(model: THREE.Object3D): void {
  const plaza = model.getObjectByName(PLAZA.name);
  if (!(plaza instanceof THREE.Mesh)) return;
  const plinth = meshComponents(plaza.geometry).components.find(
    ({ box }) => box.max.x - box.min.x > PLAZA.centerMinWidth,
  );
  plaza.removeFromParent();
  model.getObjectByName(PLAZA.colliders)?.removeFromParent();
  const fountain = model.getObjectByName(PLAZA.fountain);
  if (!plinth) return;
  if (!fountain) return;
  fountain.position.y = plaza.position.y + plinth.box.min.y;
}
