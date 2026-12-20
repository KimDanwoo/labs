import { QUALITY } from '@views/drive/lib/engine/game/quality';
import * as THREE from 'three/webgpu';

export const IDEAL_RATIO = 1920 / 1080;
export const CAMERA = { fov: 40, near: 0.1, far: 200 } as const;
export const THROTTLED_RESIZE_ORDER = 1;
export const FOCUS_ACTIONS = new Set([
  'forward',
  'right',
  'backward',
  'left',
  'boost',
  'brake',
  'respawn',
  'interact',
  'whisper',
]);
export const ZOOM = {
  base: 0.6,
  speedAmplitude: -0.25,
  speedEdge: { min: 5, max: 40 },
  floor: -0.3,
  wheelSensitivity: 0.08,
  pinchSensitivity: 0.005,
  toggleSpeed: 0.6,
  smoothing: 10,
  altitudeAmplitude: -0.45,
  altitudeRange: 24,
} as const;
const VIEW_YAW = Math.PI * 0.25;
export const SPHERICAL = {
  phiByQuality: { [QUALITY.high]: Math.PI * 0.26, [QUALITY.low]: Math.PI * 0.24 },
  theta: VIEW_YAW,
  radius: { min: 8.5, max: 18 },
  nonIdealRatioOffset: 7,
} as const;
export const AREA_MARGIN = 1.05;
export const PITCH_EASE_SECONDS = 1.2;
export const SCREEN_RIGHT = [Math.cos(VIEW_YAW), -Math.sin(VIEW_YAW)] as const;
export const LEAD = { seconds: 0.2, max: 2, smoothing: 2 } as const;
export const FOCUS = { magnetMultiplier: 0.25, easingSpeed: 10 } as const;
export const SCREEN_UP = [-Math.sin(VIEW_YAW), -Math.cos(VIEW_YAW)] as const;
export const FRAMING = {
  pull: 0.5,
  maxPull: 4.5,
  rise: 2.5,
  settledRatio: 0.6,
  zoom: -0.2,
  smoothing: 1.6,
  calmSpeed: { min: 9, max: 18 },
  portraitSideFalloff: 2,
} as const;
export const OVERVIEW = { radius: 300, phi: Math.PI * 0.2, nearRatio: 0.3, farRatio: 2.4 } as const;
export const MAP_DRAG = { scale: 10, multiplier: 2, gamepadSpeed: 20 } as const;
export const MIN_PAN_TOUCHES = 2;
export interface FocusPoint {
  trackedPosition: THREE.Vector3;
  trackedVelocity: THREE.Vector3;
  lead: THREE.Vector2;
  isTracking: boolean;
  position: THREE.Vector3;
  smoothedPosition: THREE.Vector3;
  magnet: { active: boolean; multiplier: number };
}
export interface Zoom {
  baseRatio: number;
  ratio: number;
  smoothedRatio: number;
  toggle: number;
  toggleLast: number;
}
export interface Spherical {
  phi: number;
  theta: number;
  radius: { current: number };
  offset: THREE.Vector3;
}
