export const CONTROLS_SEEN_STORAGE_KEY = 'komorebi-controls-seen-v1';

export const DIALOG = {
  none: 'none',
  map: 'map',
  observe: 'observe',
  shelter: 'shelter',
  wardrobe: 'wardrobe',
  chalkboard: 'chalkboard',
} as const;
export type Dialog = (typeof DIALOG)[keyof typeof DIALOG];

export function isScenicRest(dialog: Dialog): boolean {
  return dialog === DIALOG.observe || dialog === DIALOG.shelter;
}

export const SCENE_MOTION = { walking: 'walking', paused: 'paused', observing: 'observing' } as const;
export type SceneMotion = (typeof SCENE_MOTION)[keyof typeof SCENE_MOTION];

export const TIME = { day: 'day', evening: 'evening', night: 'night' } as const;
export type TimeOfDay = (typeof TIME)[keyof typeof TIME];
export const TIME_ORDER: readonly TimeOfDay[] = [TIME.day, TIME.evening, TIME.night];
export const TIME_LABEL = { day: '한낮', evening: '해 질 녘', night: '밤' } satisfies Record<TimeOfDay, string>;

export const WEATHER = { clear: 'clear', rain: 'rain', afterRain: 'after-rain' } as const;
export type Weather = (typeof WEATHER)[keyof typeof WEATHER];

export const WEATHER_LABEL = {
  [WEATHER.clear]: '맑음',
  [WEATHER.rain]: '지나가는 소나기',
  [WEATHER.afterRain]: '비 갠 뒤',
} satisfies Record<Weather, string>;

export const SHELTER_CAPTION = {
  [WEATHER.clear]: '처마 밑 벤치에 잠깐 앉았어요.',
  [WEATHER.rain]: '처마 끝에 빗방울이 떨어져요. 잠깐 앉아 있다 갈까요?',
  [WEATHER.afterRain]: '비가 그쳤어요. 여울 쪽에서 물소리가 들려요.',
} satisfies Record<Weather, string>;

export const WET_STREAM_CAPTION = '비가 지나간 뒤라 여울 물소리가 한층 커졌어요.';

export const TOAST_DURATION_MS = 3_500;

export const FRIEND_ACTIVITY = { none: 'none', greeting: 'greeting', rest: 'rest', ball: 'ball' } as const;
