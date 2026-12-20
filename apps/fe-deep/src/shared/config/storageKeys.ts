export const STORAGE_KEYS = {
  PROGRESS: 'fe-deep-known',
  LEGACY_PROGRESS: 'fe-interview-progress',
  BOOKMARKS: 'fe-interview-bookmarks',
  CUSTOM_SETS: 'fe-deep-custom-sets',
  ACCOUNT: 'fe-deep-account',
  GENERATION: 'fe-deep-generation',
  WRITES: 'fe-deep-writes',
  OP_PREFIX: 'fe-deep-op',
  IMPORT: 'fe-deep-import',
  LEARN_PROGRESS: 'fe-deep-learn-progress',
} as const;

export const ACCOUNT_SCOPED_KEYS = [STORAGE_KEYS.PROGRESS, STORAGE_KEYS.BOOKMARKS, STORAGE_KEYS.CUSTOM_SETS] as const;

export const DATA_CHANGED_EVENT = 'fe-deep:data-changed';
export const OUTBOX_CHANGED_EVENT = 'fe-deep:outbox-changed';
export const LEARN_PROGRESS_CHANGED_EVENT = 'fe-deep:learn-progress-changed';
