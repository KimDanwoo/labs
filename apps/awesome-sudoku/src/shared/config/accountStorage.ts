export const ACCOUNT_MARKER_KEY = 'game-account';
export const LOCAL_WRITE_EVENT = 'game:local-write';
export const SLOT_RELEASE_EVENT = 'game:slot-release';

export const GAME_SLOT = {
  GOSTOP: 'gostop',
  GUESS_WORD: 'guess-word',
  SUDOKU: 'sudoku',
} as const;

export const SAVED_GAME_KEY = {
  SLITHERLINK: 'slitherlink:game',
  NONOGRAM: 'nonogram:game',
  GOMOKU: 'gomoku:game',
  WALLS: 'walls:game',
  GOSTOP_HAND: 'gostop:hand',
} as const;
