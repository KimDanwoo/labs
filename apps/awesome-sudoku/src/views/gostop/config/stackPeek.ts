import type { PeekAnchor } from '@views/gostop/model/types/stackPeek';

export const STACK_PEEK_COPY = {
  stack: '더미',
  open: '펼쳐 보기',
  cards: '겹친 패',
} as const;

export const PEEK_TOGGLE_ATTRIBUTE = 'data-peek-toggle';

export const PEEK_ESCAPE_KEY = 'Escape';

export const PEEK_EMPTY_IDS: readonly number[] = [];

const TOP_START: PeekAnchor = { row: 'top', side: 'start' };
const TOP_END: PeekAnchor = { row: 'top', side: 'end' };
const BOTTOM_START: PeekAnchor = { row: 'bottom', side: 'start' };
const BOTTOM_END: PeekAnchor = { row: 'bottom', side: 'end' };

export const PEEK_ANCHOR: Record<number, PeekAnchor> = {
  1: TOP_START,
  2: TOP_START,
  3: TOP_START,
  4: TOP_END,
  5: TOP_END,
  6: TOP_END,
  7: BOTTOM_START,
  8: BOTTOM_START,
  9: BOTTOM_START,
  10: BOTTOM_END,
  11: BOTTOM_END,
  12: BOTTOM_END,
};

export const PEEK_DEFAULT_ANCHOR = TOP_START;
