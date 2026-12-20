export const CELL = {
  BLANK: 'blank',
  FILLED: 'filled',
  CROSSED: 'crossed',
} as const;

export const MARK_MODE = {
  FILL: 'fill',
  CROSS: 'cross',
} as const;

export const KNOWN = {
  UNKNOWN: -1,
  EMPTY: 0,
  FILLED: 1,
} as const;

export const BLOCK_SIZE = 5;

export const CELL_LABEL = {
  [CELL.BLANK]: '빈칸',
  [CELL.FILLED]: '칠함',
  [CELL.CROSSED]: 'X 표시',
} as const;

export const MARK_LABEL = {
  [MARK_MODE.FILL]: '칠하기',
  [MARK_MODE.CROSS]: 'X 표시',
} as const;

export const MARK_OPTIONS = [MARK_MODE.FILL, MARK_MODE.CROSS] as const;

export const POINTER_BUTTON = { SECONDARY: 2 } as const;

export const CROSS_KEY = 'x';

export const ARROW_STEP = {
  ArrowUp: { row: -1, col: 0 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
  ArrowRight: { row: 0, col: 1 },
} as const;

export const KEYBOARD_CLICK = 0;
