import { NONOGRAM_LEVEL } from '@views/nonogram/config/difficulty';
import type { NonogramLevel } from '@views/nonogram/model/types/nonogram';

export const HINTS_BY_LEVEL: Record<NonogramLevel, number> = {
  [NONOGRAM_LEVEL.EASY]: 3,
  [NONOGRAM_LEVEL.MEDIUM]: 4,
  [NONOGRAM_LEVEL.HARD]: 5,
};

export const INITIAL_LEVEL: NonogramLevel = NONOGRAM_LEVEL.EASY;

export const GAME_PHASE = {
  GENERATING: 'generating',
  PLAYING: 'playing',
  SOLVED: 'solved',
} as const;

export const STROKE_AXIS = {
  ROW: 'row',
  COL: 'col',
} as const;

export const GAME_ACTION = {
  GENERATE: 'generate',
  LOADED: 'loaded',
  RESTORE: 'restore',
  SET_MODE: 'setMode',
  MARK: 'mark',
  STROKE_BEGIN: 'strokeBegin',
  STROKE_TO: 'strokeTo',
  STROKE_END: 'strokeEnd',
  STROKE_CANCEL: 'strokeCancel',
  UNDO: 'undo',
  REDO: 'redo',
  HINT: 'hint',
} as const;

export const STROKE_FOLLOW_UP_ACTIONS: ReadonlySet<string> = new Set([
  GAME_ACTION.STROKE_TO,
  GAME_ACTION.STROKE_END,
  GAME_ACTION.STROKE_CANCEL,
]);

export const LEVEL_LABEL: Record<NonogramLevel, string> = {
  [NONOGRAM_LEVEL.EASY]: '쉬움',
  [NONOGRAM_LEVEL.MEDIUM]: '중간',
  [NONOGRAM_LEVEL.HARD]: '어려움',
};

export const LEVEL_OPTIONS: readonly NonogramLevel[] = Object.values(NONOGRAM_LEVEL);

export const LEVEL_TAB_CLASS =
  'h-[42px] justify-center rounded-[11px] bg-transparent text-[15px] aria-selected:bg-surface-primary aria-selected:text-text-primary dark:aria-selected:bg-border-medium';
