export const QUICK_CHECK_TYPES = ['order', 'ox'] as const;
export const VIZ_TYPES = ['flow', 'sequence', 'board', 'timeline'] as const;
export const SEQUENCE_DIRECTIONS = ['right', 'left'] as const;
export const VIZ_ITEM_MARKS = ['hot', 'new', 'changed', 'bad', 'dim', 'empty'] as const;
export const TIMELINE_KINDS = ['server', 'html', 'js', 'paint', 'ready', 'net'] as const;

export const TIMELINE_RANGE = { min: 0, max: 100 } as const;
export const SEQUENCE_SIDES = 2;
export const MIN_ORDER_ITEMS = 2;
export const SOURCE_PROTOCOL = 'https:';
