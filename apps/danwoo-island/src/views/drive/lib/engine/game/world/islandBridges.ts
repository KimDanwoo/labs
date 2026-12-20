import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import type { ColliderDescription } from '@views/drive/lib/engine/game/physics/physicsTypes';
import { islandModelGeometry, islandPaletteMaterial } from '@views/drive/lib/engine/game/world/islandModels';
import { BRIDGES, type BridgeSpan } from '@views/drive/lib/engine/game/world/layout/islandLayout';

const DECK = { top: 0.12, thickness: 0.3, landing: 3, segment: 2.4 } as const;
const RAIL = { halfThickness: 0.1, halfHeight: 0.5 } as const;
const FUNNEL = { spread: 2, overhang: 1 } as const;
const RAMP = { length: 2.5, drop: 0.6, halfThickness: 0.15 } as const;
const RIGHT = new THREE.Vector3(1, 0, 0);
const RAIL_SIDES = [-1, 1] as const;
const BRIDGE_ENDS = [-1, 1] as const;
const UP = new THREE.Vector3(0, 1, 0);

interface SpanFrame {
  readonly center: THREE.Vector3;
  readonly length: number;
  readonly rotation: THREE.Quaternion;
}

function spanFrame({ from, to }: BridgeSpan): SpanFrame {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  return {
    center: new THREE.Vector3((from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2),
    length: Math.hypot(dx, dz) + DECK.landing * 2,
    rotation: new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(dx, dz)),
  };
}

function bridgeGeometry(length: number): THREE.BufferGeometry {
  const count = Math.max(1, Math.round(length / DECK.segment));
  const stretch = length / (count * DECK.segment);
  const decks = Array.from({ length: count }, (_, index) => {
    const z = (index + 0.5) * DECK.segment * stretch - length / 2;
    const matrix = new THREE.Matrix4().makeTranslation(0, 0, z).scale(new THREE.Vector3(1, 1, stretch));
    return islandModelGeometry('bridgeDeck', { matrix });
  });
  const ends = [-1, 1].map((side) =>
    islandModelGeometry('bridgeEnd', { matrix: new THREE.Matrix4().makeTranslation(0, 0, (side * length) / 2) }),
  );
  const merged = mergeGeometries([...decks, ...ends]);
  if (!merged) throw new Error('다리 형상을 합치지 못했어요.');
  return merged;
}

function railColliders(span: BridgeSpan, length: number, side: number): ColliderDescription[] {
  const railX = side * (span.width / 2 - RAIL.halfThickness);
  const y = DECK.top + RAIL.halfHeight;
  const straight = length / 2 - DECK.landing;
  const flareX = side * FUNNEL.spread;
  const flareZ = DECK.landing + FUNNEL.overhang;
  const flareLength = Math.hypot(flareX, flareZ);
  const flares = BRIDGE_ENDS.map(
    (end): ColliderDescription => ({
      shape: 'cuboid',
      parameters: [RAIL.halfThickness, RAIL.halfHeight, flareLength / 2],
      position: { x: railX + flareX / 2, y, z: end * (straight + flareZ / 2) },
      quaternion: new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(flareX, end * flareZ)),
    }),
  );
  return [
    { shape: 'cuboid', parameters: [RAIL.halfThickness, RAIL.halfHeight, straight], position: { x: railX, y, z: 0 } },
    ...flares,
  ];
}

function rampColliders(span: BridgeSpan, length: number): ColliderDescription[] {
  const pitch = Math.atan2(RAMP.drop, RAMP.length);
  const slope = Math.hypot(RAMP.drop, RAMP.length);
  return BRIDGE_ENDS.map((end): ColliderDescription => {
    const tilt = end * pitch;
    const normal = new THREE.Vector3(0, Math.cos(tilt), Math.sin(tilt)).multiplyScalar(RAMP.halfThickness);
    return {
      shape: 'cuboid',
      parameters: [span.width / 2, RAMP.halfThickness, slope / 2],
      position: {
        x: 0,
        y: DECK.top - RAMP.drop / 2 - normal.y,
        z: end * (length / 2 + RAMP.length / 2) - normal.z,
      },
      quaternion: new THREE.Quaternion().setFromAxisAngle(RIGHT, tilt),
    };
  });
}

export function placeIslandBridges(): void {
  const { objects } = getGame();
  const material = islandPaletteMaterial('bridgeDeck');
  for (const span of BRIDGES) {
    const { center, length, rotation } = spanFrame(span);
    const mesh = new THREE.Mesh(bridgeGeometry(length), material);
    mesh.name = 'islandBridge';
    objects.add(
      { model: mesh },
      {
        type: 'fixed',
        position: center,
        rotation,
        friction: 0,
        frictionRule: 'min',
        colliders: [
          {
            shape: 'cuboid',
            parameters: [span.width / 2, DECK.thickness / 2, length / 2],
            position: { x: 0, y: DECK.top - DECK.thickness / 2, z: 0 },
          },
          ...RAIL_SIDES.flatMap((side) => railColliders(span, length, side)),
          ...rampColliders(span, length),
        ],
      },
    );
  }
}
