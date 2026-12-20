import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import type { CinematicShot } from '@views/drive/lib/engine/game/view/cinematic';
import { createParts, type Parts } from '@views/drive/lib/engine/game/world/islandGeometry';
import type { PartName } from '@views/drive/lib/engine/game/world/islandMaterials';

const LEFTOVERS = [
  'Cube065',
  'mainTablePhysicalDynamic',
  'physicalFixed001',
  'blackBoardPhysicalDynamic',
  'carpet',
  'refPrevious',
  'refNext',
  'refAttributes',
  'refPagination',
  'refTitle',
  'refArrowNextImage',
  'refArrowPreviousImage',
  'refIntersectNextImage',
  'refIntersectPreviousImage',
  'refIntersectNextProject',
  'refIntersectPreviousProject',
];

const CARD = {
  side: 0.18,
  bottom: 0.22,
  top: 0.42,
  depth: 0.05,
  inset: -0.035,
  rim: 0.05,
  rimDepth: 0.03,
  rimInset: -0.05,
  back: -0.066,
  ink: 0.012,
} as const;
const STAMP = {
  inset: 0.45,
  drop: 0.5,
  outer: [0.5, 0.6],
  inner: [0.38, 0.46],
  picture: [0.26, 0.2],
  lift: 0.05,
} as const;
const POSTMARK = { radius: 0.3, tube: 0.025, radial: 4, tubular: 20, shift: [0.45, -0.1] } as const;
const CANCEL_LINES = { length: 0.8, shift: 0.95, rows: [0.12, 0, -0.12] } as const;
const ADDRESS_LINES = { length: 1.4, rows: [-0.15, -0.5, -0.85] } as const;
const MESSAGE_LINES = { start: 0.25, rows: [0.6, 0.3, 0, -0.3], lengths: [1.5, 1.3, 1.6, 0.9] } as const;
const FRONT_STAMP = { inset: 0.3, tilt: 0.08, front: 0.012, mark: [-0.42, -0.08] } as const;
const STROKE = 0.03;
const DIVIDER_SHARE = 0.7;

const FACING = new THREE.Vector3(0, 0, 1);
const SHOT_RISE = 0.08;

interface CardSize {
  readonly halfWidth: number;
  readonly halfHeight: number;
}

function imageSize(images: THREE.Object3D): CardSize {
  const isMesh = images instanceof THREE.Mesh;
  if (!isMesh) throw new Error('엽서 이미지가 메시가 아니에요.');
  images.geometry.computeBoundingBox();
  const size = images.geometry.boundingBox?.getSize(new THREE.Vector3()) ?? new THREE.Vector3();
  return { halfWidth: size.x / 2, halfHeight: size.y / 2 };
}

function paintCardFront(parts: Parts, { halfWidth, halfHeight }: CardSize): void {
  const width = halfWidth * 2 + CARD.side * 2;
  const height = halfHeight * 2 + CARD.bottom + CARD.top;
  const centerY = (CARD.top - CARD.bottom) / 2;
  parts.box('paperBoard', [width, height, CARD.depth], { position: [0, centerY, CARD.inset] });
  parts.box('paperEdge', [width + CARD.rim * 2, height + CARD.rim * 2, CARD.rimDepth], {
    position: [0, centerY, CARD.rimInset],
  });
  paintFrontStamp(parts, { halfWidth, halfHeight });
}

function paintFrontStamp(parts: Parts, { halfWidth, halfHeight }: CardSize): void {
  const x = halfWidth + CARD.side - FRONT_STAMP.inset;
  const y = halfHeight + CARD.top - FRONT_STAMP.inset;
  const layer = (depth: number): number => FRONT_STAMP.front + CARD.ink * depth;
  const rotation = [0, 0, -FRONT_STAMP.tilt] as const;
  parts.box('bunting2', [...STAMP.outer, CARD.ink], { position: [x, y, layer(0)], rotation });
  parts.box('bunting4', [...STAMP.inner, CARD.ink], { position: [x, y, layer(1)], rotation });
  parts.box('lagoon', [...STAMP.picture, CARD.ink], { position: [x, y + STAMP.lift, layer(2)], rotation });
  const [markX, markY] = FRONT_STAMP.mark;
  parts.add('lagoonDeep', new THREE.TorusGeometry(POSTMARK.radius, POSTMARK.tube, POSTMARK.radial, POSTMARK.tubular), {
    position: [x + markX, y + markY, layer(3)],
  });
}

function inkLine(parts: Parts, name: PartName, length: number, [x, y]: readonly [number, number]): void {
  parts.box(name, [length, STROKE, CARD.ink], { position: [x, y, CARD.back - CARD.ink / 2] });
}

function paintCardBack(parts: Parts, { halfWidth, halfHeight }: CardSize): void {
  const stampX = -(halfWidth - STAMP.inset);
  const stampY = halfHeight + CARD.top - STAMP.drop;
  const layer = (depth: number): number => CARD.back - CARD.ink * depth;
  parts.box('bunting2', [...STAMP.outer, CARD.ink], { position: [stampX, stampY, layer(1)] });
  parts.box('bunting4', [...STAMP.inner, CARD.ink], { position: [stampX, stampY, layer(2)] });
  parts.box('lagoon', [...STAMP.picture, CARD.ink], { position: [stampX, stampY + STAMP.lift, layer(3)] });
  const [markX, markY] = POSTMARK.shift;
  parts.add('lagoonDeep', new THREE.TorusGeometry(POSTMARK.radius, POSTMARK.tube, POSTMARK.radial, POSTMARK.tubular), {
    position: [stampX + markX, stampY + markY, layer(4)],
  });
  for (const row of CANCEL_LINES.rows) {
    inkLine(parts, 'lagoonDeep', CANCEL_LINES.length, [stampX + CANCEL_LINES.shift, stampY + row]);
  }
  parts.box('paperEdge', [STROKE, halfHeight * 2 * DIVIDER_SHARE, CARD.ink], {
    position: [0, 0, CARD.back - CARD.ink / 2],
  });
  for (const row of ADDRESS_LINES.rows) inkLine(parts, 'lagoonDeep', ADDRESS_LINES.length, [-halfWidth / 2, row]);
  for (const [order, row] of MESSAGE_LINES.rows.entries()) {
    const length = MESSAGE_LINES.lengths[order] ?? ADDRESS_LINES.length;
    inkLine(parts, 'lagoon', length, [MESSAGE_LINES.start + length / 2, row]);
  }
}

function postcardShot(card: THREE.Object3D, { halfWidth, halfHeight }: CardSize): CinematicShot {
  const toward = FACING.clone().applyQuaternion(card.quaternion).setY(0).normalize().setY(SHOT_RISE).normalize();
  const center = new THREE.Vector3(0, (CARD.top - CARD.bottom) / 2, 0).applyQuaternion(card.quaternion);
  return {
    target: card.position.clone().add(center),
    toward,
    width: (halfWidth + CARD.side + CARD.rim) * 2,
    height: halfHeight * 2 + CARD.bottom + CARD.top + CARD.rim * 2,
  };
}

export function clearPostcardBooth(model: THREE.Object3D): void {
  for (const name of LEFTOVERS) model.getObjectByName(name)?.removeFromParent();
}

export class Postcard {
  readonly group = new THREE.Group();
  readonly #size: CardSize;

  constructor(images: THREE.Object3D, riders: readonly THREE.Object3D[]) {
    this.#size = imageSize(images);
    const card = this.group;
    card.name = 'postcard';
    images.updateWorldMatrix(true, false);
    images.matrixWorld.decompose(card.position, card.quaternion, new THREE.Vector3());
    getGame().scene.add(card);
    card.updateWorldMatrix(true, false);
    for (const rider of [images, ...riders]) card.attach(rider);
    const parts = createParts();
    paintCardFront(parts, this.#size);
    paintCardBack(parts, this.#size);
    card.add(parts.build());
  }

  moveTo(position: THREE.Vector3, yaw: number): CinematicShot {
    const card = this.group;
    card.position.copy(position);
    card.rotation.set(0, yaw, 0);
    card.scale.setScalar(1);
    card.updateMatrixWorld(true);
    return postcardShot(card, this.#size);
  }
}
