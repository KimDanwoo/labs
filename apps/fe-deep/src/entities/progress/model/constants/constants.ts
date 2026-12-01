export const RECHECK_DAYS = { first: 7, repeat: 30 } as const;

export const KNOWN_STATE = { unseen: 'unseen', unknown: 'unknown', known: 'known', recheck: 'recheck' } as const;

export const STREAK_LOOKBACK_DAYS = 365;

export const PROGRESS_STORE_VERSION = 1;

export const DATE_PART_LENGTH = 2;
