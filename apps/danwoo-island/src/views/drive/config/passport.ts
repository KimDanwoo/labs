import { MILESTONE } from '@views/drive/lib/engine/game/passportRules';
import { TOAST_KIND } from '@views/drive/model/store/passportStore';

export const PASSPORT_PAGE = { core: 'core', island: 'island', seal: 'seal' } as const;
export type PassportPage = (typeof PASSPORT_PAGE)[keyof typeof PASSPORT_PAGE];

export const PASSPORT_PAGES: readonly { name: PassportPage; label: string }[] = [
  { name: PASSPORT_PAGE.core, label: '핵심' },
  { name: PASSPORT_PAGE.island, label: '섬 곳곳' },
  { name: PASSPORT_PAGE.seal, label: '완주 도장' },
];

export const TOAST_DURATION = {
  [TOAST_KIND.issued]: 4000,
  [TOAST_KIND.reset]: 3500,
  [TOAST_KIND.blocked]: 3000,
  [MILESTONE.stamp]: 4500,
  [MILESTONE.coreComplete]: 8000,
  [MILESTONE.complete]: 10000,
} as const;

export const STAMP_LOOK = {
  turn: 4,
  pressure: { min: 0.8, max: 0.97 },
  drift: 22,
  seeds: 997,
} as const;

export const STAMP_INK = {
  bleed: { frequency: 0.08, octaves: 2, scale: 1.6, blur: 0.3 },
  grain: { frequency: 0.7, octaves: 1, matrix: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.4 0 0 0 -0.3' },
} as const;

export const STAMP_RIM = { margin: 12, radius: 37 } as const;

export const SIGNATURE = {
  viewBox: '0 0 160 40',
  path: 'M8 30C12 30 15 9 21 9S19 33 14 30 24 15 30 17 29 29 35 27 42 16 48 17 45 29 52 27 61 13 68 18 64 31 73 27 84 17 96 19M22 36C62 31 112 31 154 21',
} as const;

export const FINALE_OPEN_DELAY = 1600;
export const FINALE_STAGGER = 60;

export const EMPTY_SLOT_HINT = '가 보면 찍혀요';

export const SUMMARY_TITLE = '3분 요약';
export const SUMMARY_TEASER_AT = 2;
export const SUMMARY_POST_COUNT = 3;
export const PASSPORT_PANEL_ID = 'passport-page';
export const PASSPORT_FINALE_ID = 'passport-finale-title';

export const SKETCH_SPOT_RADIUS = { core: 6, plain: 4 } as const;
export const SELECTED_TAB = '[role="tab"][aria-selected="true"]';
