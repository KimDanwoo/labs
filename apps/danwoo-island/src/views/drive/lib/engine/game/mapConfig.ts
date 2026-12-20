import type { IslandPlace } from '@views/drive/lib/engine/game/islandPlaces';
import type { ScreenInsets } from '@views/drive/lib/engine/game/view/overviewFrame';
import * as THREE from 'three/webgpu';

export const MAP_ACTION = {
  name: 'map',
  categories: ['modal', 'menu', 'wandering', 'racing'],
  keys: ['Keyboard.m', 'Keyboard.KeyM'],
};
export const PIN_LIFT = 1.6;
export const PIN_GAP = 6;
export const PIN_SPACING = 44;
export const FLIGHT = { rise: 1.3, land: 1.5, ease: 'power3.inOut' } as const;
export const HIDDEN_CLASS = 'is-hidden';
export const SELECTED_CLASS = 'is-selected';
export const NEAR_CLASS = 'is-near';
export const NEAR_LABELS = { radius: 140, count: 3 } as const;
export const SCREEN_MARGIN = 8;
const YAW_STEP = Math.PI / 12;
export const LANDSCAPE_YAWS = [0] as const;
export const PORTRAIT_YAWS = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].map((step) => step * YAW_STEP);
export const WIDE_HUD = { width: 1920, insetRatio: 0.04, baseInset: 16 } as const;
export const COMPACT_SCREEN = { width: 720, height: 500 } as const;
export const REFRAME_DURATION = 0.3;
export const PAN_REACH = 0.6;
export const FRAME_INSETS = {
  wide: { top: 130, right: 390, bottom: 75, left: 60 },
  compact: { top: 96, right: 16, bottom: 96, left: 16 },
  short: { top: 120, right: 340, bottom: 80, left: 40 },
} as const satisfies Record<string, ScreenInsets>;
export interface Pin {
  readonly place: IslandPlace;
  readonly element: HTMLElement;
  readonly anchor: THREE.Vector3;
}
