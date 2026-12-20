import type { Track } from '@views/drive/lib/engine/game/tracks';
import type { Trail } from '@views/drive/lib/engine/game/trails';
import * as THREE from 'three/webgpu';

export type PaintName = 'coral' | 'red' | 'orange' | 'white' | 'black' | 'flames' | 'abyssal' | 'passport';
export interface BlinkerCallbacks {
  left: (action: { active: boolean }) => void;
  right: (action: { active: boolean }) => void;
}
export interface Antenna {
  spinner: THREE.Object3D;
}
export interface BoostTrails {
  left: Trail;
  right: Trail;
  leftAnchor: THREE.Object3D;
  rightAnchor: THREE.Object3D;
}
export interface VisualWheel {
  container: THREE.Object3D;
  cylinder: THREE.Object3D;
  suspension: THREE.Object3D | null;
  painted: THREE.Mesh | null;
  groundTrack: Track;
}
const PART_NAMES = [
  'bodyPainted',
  'chassis',
  'blinkerLeft',
  'blinkerRight',
  'stopLights',
  'backLights',
  'wheelContainer',
  'cell1',
  'cell2',
  'cell3',
  'energy',
] as const;
export type PartName = (typeof PART_NAMES)[number];
const PART_PATTERNS = PART_NAMES.map((name) => new RegExp(`^(${name})`, 'i'));
export const WHEEL_COUNT = 4;
export const MIRRORED_WHEELS = new Set([0, 2]);
export const BLINK_INTERVAL = 0.8;
export const STEERING_EASING = 16;
export const WHEEL_ROTATION_SCALE = 0.006;
export const WHEEL_MAX_Y = -0.5;
export const WHEEL_EASING = 25;
export const MAIN_TRACK_MAX_ELEVATION = 1.5;
export const BOOST = { speed: 1.2, easePower: 7 } as const;
export const TRAIL_OFFSETS = { left: [-1.05, -0.75, -0.75], right: [-1.05, -0.75, 0.75] } as const;
export const GROUNDED_WHEELS = 2;
export const TOUCHDOWN = { fallSpeed: 1, splash: 2 } as const;
export const PINWHEEL = {
  base: [-1.18, 0.3, 0.6],
  top: [-1.3, 1.42, 0.6],
  mastRadius: 0.014,
  blades: ['bunting2', 'bunting4', 'bunting1', 'bunting3'],
  radius: 0.2,
  bladeWidth: 0.11,
  bladeSides: 3,
  thickness: 0.12,
  hub: 0.03,
  hubDepth: 0.06,
  idleSpin: 1.5,
  speedSpin: 1.2,
} as const;
function enableBackSideShadows(child: THREE.Object3D): void {
  if (!(child instanceof THREE.Mesh)) return;
  if (!(child.material instanceof THREE.Material)) return;
  child.receiveShadow = true;
  child.castShadow = true;
  child.material.shadowSide = THREE.BackSide;
}

export function findParts(model: THREE.Object3D): Map<string, THREE.Object3D> {
  const parts = new Map<string, THREE.Object3D>();
  model.traverse((child) => {
    enableBackSideShadows(child);
    for (const pattern of PART_PATTERNS) {
      const match = pattern.exec(child.name);
      if (match) parts.set(match[0], child);
    }
  });
  return parts;
}
export function trailAnchor(parent: THREE.Object3D, [x, y, z]: readonly [number, number, number]): THREE.Object3D {
  const anchor = new THREE.Object3D();
  anchor.position.set(x, y, z);
  parent.add(anchor);
  return anchor;
}
