export const CONTROLS_SEEN_STORAGE_KEY = 'komorebi-controls-seen-v1';

export const DIALOG = {
  none: 'none',
  map: 'map',
  observe: 'observe',
  wardrobe: 'wardrobe',
  chalkboard: 'chalkboard',
} as const;
export type Dialog = (typeof DIALOG)[keyof typeof DIALOG];

export const SCENE_MOTION = { walking: 'walking', paused: 'paused', observing: 'observing' } as const;
export type SceneMotion = (typeof SCENE_MOTION)[keyof typeof SCENE_MOTION];

export const TIME = { day: 'day', evening: 'evening', night: 'night' } as const;
export type TimeOfDay = (typeof TIME)[keyof typeof TIME];
export const TIME_ORDER: readonly TimeOfDay[] = [TIME.day, TIME.evening, TIME.night];
export const TIME_LABEL = { day: '한낮', evening: '해 질 녘', night: '밤' } satisfies Record<TimeOfDay, string>;

export const WEATHER = { clear: 'clear', rain: 'rain' } as const;
export type Weather = (typeof WEATHER)[keyof typeof WEATHER];

export const TOAST_DURATION_MS = 3_500;

export const FRIEND_ACTIVITY = { none: 'none', greeting: 'greeting', rest: 'rest', ball: 'ball' } as const;
