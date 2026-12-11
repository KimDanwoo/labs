export const GAME_ACTION = {
  PLACE: 'place',
  UNDO: 'undo',
  RESET: 'reset',
  SELECT_STONE: 'selectStone',
  RESTORE: 'restore',
} as const;

export const SAVED_GAME_KEY = 'gomoku:game';

export const OUTCOME = {
  PLAYING: 'playing',
  WON: 'won',
  LOST: 'lost',
  DRAW: 'draw',
} as const;
