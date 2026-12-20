import * as THREE from 'three/webgpu';

const FIELD = { min: 40, max: 90, margin: 1.05 } as const;
export const GRASS_CELL = { size: 16, span: 192 } as const;
export const TUFT_SPACING = 0.42;
const JITTER = 0.85;
const TURF_FROM = 0.15;
const RING_BELOW = 0.9;
const SPARSE_SHARE = 0.3;
export const LUSH = {
  clump: [1.05, 0.83],
  bend: [0.9, 1.3],
  bendStrength: 1.1,
  sweep: [0.21, 0.17],
  sweepShare: 0.2,
  dense: [0.32, 0.62],
} as const;
export const TUFT_STRIDE = 4;
export const LOW_SHARE = 0.45;

interface GroundPoint {
  readonly x: number;
  readonly z: number;
}

export type GrassSampler = (x: number, z: number) => number;

export function fieldSize(viewRadius: number): number {
  return Math.min(FIELD.max, Math.max(FIELD.min, viewRadius * 2 * FIELD.margin));
}

export function lushness(x: number, z: number): number {
  const [clumpX, clumpZ] = LUSH.clump;
  const [bendX, bendZ] = LUSH.bend;
  const [sweepX, sweepZ] = LUSH.sweep;
  const clumps =
    Math.sin(x * clumpX + Math.sin(z * bendZ) * LUSH.bendStrength) +
    Math.sin(z * clumpZ + Math.sin(x * bendX) * LUSH.bendStrength);
  const sweep = Math.sin(x * sweepX + z * sweepZ);
  const wave = (clumps / 2) * (1 - LUSH.sweepShare) + sweep * LUSH.sweepShare;
  return THREE.MathUtils.clamp(0.5 + wave / 2, 0, 1);
}

export function density(lush: number): number {
  const [from, to] = LUSH.dense;
  return SPARSE_SHARE + (1 - SPARSE_SHARE) * THREE.MathUtils.smoothstep(lush, from, to);
}

function gapTo(cell: number, center: number): number {
  const { size } = GRASS_CELL;
  return Math.max(cell * size - center, center - (cell + 1) * size, 0);
}

export function isCellInField(cell: GroundPoint, center: GroundPoint, radius: number): boolean {
  return Math.hypot(gapTo(cell.x, center.x), gapTo(cell.z, center.z)) < radius;
}

export function cellCount(): number {
  return GRASS_CELL.span / GRASS_CELL.size;
}

export function shownTufts(tufts: number, share: number): number {
  return Math.ceil(tufts * share);
}

const SALT = { x: 0x27d4eb2d, z: 0x165667b1, kind: 0x9e3779b9, mixA: 0x85ebca6b, mixB: 0xc2b2ae35 } as const;
const SHIFT = { first: 15, second: 13, last: 16 } as const;
const UINT_RANGE = 2 ** 32;
const ROLL = { x: 1, z: 2, seed: 3, keep: 4 } as const;

function roll(column: number, row: number, kind: number): number {
  let hash = Math.imul(column, SALT.x) ^ Math.imul(row, SALT.z) ^ Math.imul(kind, SALT.kind);
  hash = Math.imul(hash ^ (hash >>> SHIFT.first), SALT.mixA);
  hash = Math.imul(hash ^ (hash >>> SHIFT.second), SALT.mixB);
  return ((hash ^ (hash >>> SHIFT.last)) >>> 0) / UINT_RANGE;
}

function isPlanted(grass: number, lush: number, keep: number): boolean {
  const isRing = grass < RING_BELOW;
  return isRing || keep < density(lush);
}

export function plantCell(cell: GroundPoint, grassAt: GrassSampler): Float32Array {
  const { size } = GRASS_CELL;
  const steps = Math.round(size / TUFT_SPACING);
  const spacing = size / steps;
  const planted: number[] = [];
  for (let step = 0; step < steps * steps; step += 1) {
    const column = cell.x * steps + (step % steps);
    const row = cell.z * steps + Math.floor(step / steps);
    const x = (column + 0.5 + (roll(column, row, ROLL.x) - 0.5) * JITTER) * spacing;
    const z = (row + 0.5 + (roll(column, row, ROLL.z) - 0.5) * JITTER) * spacing;
    const grass = grassAt(x, z);
    if (grass <= TURF_FROM) continue;
    const lush = lushness(x, z);
    if (isPlanted(grass, lush, roll(column, row, ROLL.keep))) planted.push(x, z, lush, roll(column, row, ROLL.seed));
  }
  const count = planted.length / TUFT_STRIDE;
  const seedAt = (tuft: number): number => planted[tuft * TUFT_STRIDE + TUFT_STRIDE - 1] ?? 0;
  const order = Array.from({ length: count }, (_, tuft) => tuft).sort((a, b) => seedAt(a) - seedAt(b));
  const tufts = new Float32Array(planted.length);
  order.forEach((tuft, slot) => {
    tufts.set(planted.slice(tuft * TUFT_STRIDE, (tuft + 1) * TUFT_STRIDE), slot * TUFT_STRIDE);
  });
  return tufts;
}

const RGBA = 4;
const BYTE = 255;
const GREEN = 1;

export function terrainGrass(image: unknown): GrassSampler {
  const isDrawable = image instanceof HTMLImageElement || image instanceof ImageBitmap;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return () => 0;
  if (!isDrawable) return () => 0;
  canvas.width = image.width;
  canvas.height = image.height;
  context.drawImage(image, 0, 0);
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  const at = (column: number, row: number): number => {
    const safeColumn = THREE.MathUtils.clamp(column, 0, width - 1);
    const safeRow = THREE.MathUtils.clamp(row, 0, height - 1);
    return (data[(safeRow * width + safeColumn) * RGBA + GREEN] ?? 0) / BYTE;
  };
  return (x, z) => {
    const u = (x / GRASS_CELL.span + 0.5) * width - 0.5;
    const v = (z / GRASS_CELL.span + 0.5) * height - 0.5;
    const column = Math.floor(u);
    const row = Math.floor(v);
    const across = u - column;
    const down = v - row;
    const top = THREE.MathUtils.lerp(at(column, row), at(column + 1, row), across);
    const bottom = THREE.MathUtils.lerp(at(column, row + 1), at(column + 1, row + 1), across);
    return THREE.MathUtils.lerp(top, bottom, down);
  };
}
