import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import type { AreaKey } from '@views/drive/lib/engine/game/world/layout/islandLayout';

export const LIGHT_SLOTS = 8;
export const LIGHT_LIMIT = { [QUALITY.high]: LIGHT_SLOTS, [QUALITY.low]: 4 } satisfies Record<QualityLevel, number>;
export const LIT_GLOW = 0.3;
export const WRAP = 0.5;
export const LIGHT_CAP = 0.95;

export interface LampLook {
  color: string;
  radius: number;
  intensity: number;
  offset: readonly [number, number, number];
}

export const LAMP_LOOKS = {
  garden: { color: '#ffb866', radius: 6, intensity: 1.45, offset: [0, 0.75, 0] },
  pole: { color: '#ffc27a', radius: 9, intensity: 1.5, offset: [0.54, 1, 0] },
} as const satisfies Record<string, LampLook>;

export const HEADLIGHT = {
  color: '#ffe3b0',
  intensity: 1.15,
  range: 16,
  cosOuter: 0.86,
  cosInner: 0.985,
  start: 0.7,
  forward: 1.35,
  height: 0.35,
  steerLead: 0.45,
  glow: [0.3, 1],
} as const;

export const TAIL_LIGHT = {
  color: '#ff3a2a',
  radius: 2.6,
  intensity: 0.4,
  brakeIntensity: 1.1,
  back: -1.75,
  height: 0.3,
} as const;

interface PlaceLight {
  area: AreaKey;
  offset: readonly [number, number, number];
  color: string;
  radius: number;
  intensity: number;
}

const BOARD = { color: '#ffc68a', radius: 8, intensity: 0.9 } as const;
const FIRE = { color: '#ff8a3c', radius: 8, intensity: 1.5 } as const;

export const PLACE_LIGHTS: readonly PlaceLight[] = [
  { area: 'projects', offset: [2.8, 3.2, 3.4], ...BOARD },
  { area: 'career', offset: [3.6, 2.6, 3.6], ...FIRE, radius: 9, intensity: 1.2 },
  { area: 'behindTheScene', offset: [-0.4, 3, -5.3], ...BOARD, intensity: 0.5 },
  { area: 'lab', offset: [2.3, 3.2, 2.6], ...BOARD },
  { area: 'circuit', offset: [-3.8, 3, 11.5], ...BOARD },
  { area: 'landing', offset: [5.1, 1.6, 11.3], ...FIRE },
  { area: 'landing', offset: [-5, 3, -5.2], ...BOARD, radius: 6 },
  { area: 'beachGoal', offset: [18, 2.6, -9.9], color: '#ff9f80', radius: 7.5, intensity: 1.8 },
];
