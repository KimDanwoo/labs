import { alea } from 'seedrandom';
import * as THREE from 'three/webgpu';

export const TUFT = { blades: 5, lowBlades: 3, verticesPerBlade: 5, trianglesPerBlade: 3 } as const;
export const TUFT_REACH = 0.6;
const BLADE = {
  height: [0.3, 0.46],
  reach: [0.14, 0.3],
  heart: { height: 1.25, reach: 0.35 },
  width: 0.12,
  rootWidth: 0.6,
  crown: 0.02,
  midReach: 0.35,
  midHeight: 0.72,
  droop: 0.86,
  midBend: 0.3,
  midShade: 0.5,
} as const;
const BLADE_ORDER = [0, 2, 4, 1, 3] as const;
const YAW_JITTER = 0.6;
const TONE_JITTER = 1;
const BLADE_INDICES = [0, 1, 2, 2, 1, 3, 2, 3, 4] as const;
const FULL_TURN = Math.PI * 2;
const INDICES_PER_BLADE = TUFT.trianglesPerBlade * 3;

const within = ([min, max]: readonly [number, number], ratio: number): number => min + (max - min) * ratio;

function bladeVertices(leaf: number, random: () => number): number[][] {
  const isHeart = leaf === 0;
  const yaw = ((leaf + random() * YAW_JITTER) / TUFT.blades) * FULL_TURN;
  const height = within(BLADE.height, random()) * (isHeart ? BLADE.heart.height : 1);
  const reach = within(BLADE.reach, random()) * (isHeart ? BLADE.heart.reach : 1);
  const halfWidth = BLADE.width / 2;
  const out = [Math.cos(yaw), Math.sin(yaw)] as const;
  const at = (distance: number, side: number): [number, number] => [
    out[0] * distance - out[1] * side,
    out[1] * distance + out[0] * side,
  ];
  const stations = [
    { reach: 0, height: 0, width: BLADE.rootWidth, bend: 0, shade: 0 },
    { reach: BLADE.midReach, height: BLADE.midHeight, width: 1, bend: BLADE.midBend, shade: BLADE.midShade },
  ];
  const strip = stations.flatMap((station) =>
    [-1, 1].map((side) => {
      const [x, z] = at(BLADE.crown + reach * station.reach, side * halfWidth * station.width);
      return [x, height * station.height, z, station.bend, station.shade];
    }),
  );
  const [tipX, tipZ] = at(BLADE.crown + reach, 0);
  return [...strip, [tipX, height * BLADE.droop, tipZ, 1, 1]];
}

export function tuftGeometry(): THREE.BufferGeometry {
  const random = alea('tuft');
  const position: number[] = [];
  const blade: number[] = [];
  const index: number[] = [];
  for (const [order, leaf] of BLADE_ORDER.entries()) {
    const first = position.length / 3;
    const tone = (random() - 0.5) * TONE_JITTER;
    const isExtra = Number(order >= TUFT.lowBlades);
    for (const [px = 0, py = 0, pz = 0, bend = 0, shade = 0] of bladeVertices(leaf, random)) {
      position.push(px, py, pz);
      blade.push(bend, shade, tone, isExtra);
    }
    index.push(...BLADE_INDICES.map((corner) => first + corner));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('blade', new THREE.Float32BufferAttribute(blade, 4));
  geometry.setIndex(index);
  return geometry;
}

export function bladeIndexCount(blades: number): number {
  return blades * INDICES_PER_BLADE;
}
