export const SURFACE = { sand: 'sand', turf: 'turf', water: 'water' } as const;
export type Surface = (typeof SURFACE)[keyof typeof SURFACE];

interface TerrainSample {
  readonly grass: number;
  readonly depth: number;
}

interface DriveState {
  readonly speed: number;
  readonly isBoosting: boolean;
  readonly isGrounded: boolean;
}

const WATER_DEPTH = 0.05;
const TURF_COVER = 0.5;
const TERRAIN_SPAN = 192;
const SPEED = { min: 3, cruise: 11 } as const;
const STRENGTH = { min: 0.2, cruise: 0.5, boost: 1 } as const;

export function classifySurface({ grass, depth }: TerrainSample): Surface {
  if (depth > WATER_DEPTH) return SURFACE.water;
  return grass > TURF_COVER ? SURFACE.turf : SURFACE.sand;
}

export function terrainTexel(x: number, z: number, resolution: number): readonly [column: number, row: number] {
  const toTexel = (value: number): number =>
    Math.min(resolution - 1, Math.max(0, Math.floor((value / TERRAIN_SPAN + 1 / 2) * resolution)));
  return [toTexel(x), toTexel(z)];
}

export function trailStrength({ speed, isBoosting, isGrounded }: DriveState): number {
  if (!isGrounded) return 0;
  if (speed < SPEED.min) return 0;
  if (isBoosting) return STRENGTH.boost;
  const pace = Math.min(1, (speed - SPEED.min) / (SPEED.cruise - SPEED.min));
  return STRENGTH.min + (STRENGTH.cruise - STRENGTH.min) * pace;
}
