import { NONOGRAM_LEVEL } from '@views/nonogram/config/difficulty';
import type { NonogramLevel } from '@views/nonogram/model/types/nonogram';

export const CLUE_TEXT: Record<NonogramLevel, string> = {
  [NONOGRAM_LEVEL.EASY]: 'text-[17px] gap-x-2 gap-y-0.5',
  [NONOGRAM_LEVEL.MEDIUM]: 'text-[13px] gap-x-1.5 gap-y-0',
  [NONOGRAM_LEVEL.HARD]: 'text-[12px] gap-x-1 gap-y-0',
};

export const CELL_RIGHT = {
  last: 'border-r-0',
  block: 'border-r-2 border-r-text-tertiary/70',
  plain: 'border-r border-r-border-medium',
} as const;

export const CELL_BOTTOM = {
  last: 'border-b-0',
  block: 'border-b-2 border-b-text-tertiary/70',
  plain: 'border-b border-b-border-medium',
} as const;
