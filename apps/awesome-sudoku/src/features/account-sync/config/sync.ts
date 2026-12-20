import { GAME_SLOT } from '@shared/config/accountStorage';
import type { GameSlot } from '@shared/lib/accountSlot';

export const SYNC_META_PREFIX = 'game-sync';
export const SYNC_EDITED_PREFIX = 'game-sync-edited';
export const SYNC_LOCK_PREFIX = 'game-sync-lock';
export const SYNC_RESET_PREFIX = 'game-sync-reset';
export const DOC_SCHEMA = 1;
export const MAX_DOC_BYTES = 50_000;
export const MAX_CONFLICT_ROUNDS = 3;
export const SIGN_OUT_FLUSH_TIMEOUT_MS = 3_000;
export const INITIAL_SYNC_TIMEOUT_MS = 5_000;

export const SYNC_ERROR = {
  OWNER: 'FD001',
  GENERATION: 'FD002',
} as const;

export const FLUSH_DELAY_MS: Record<GameSlot, number> = {
  [GAME_SLOT.GOSTOP]: 1_500,
  [GAME_SLOT.GUESS_WORD]: 1_000,
  [GAME_SLOT.SUDOKU]: 30_000,
};

export const GUEST_CHOICE = {
  DEVICE: 'device',
  ACCOUNT: 'account',
} as const;

export const SYNC_PHASE = {
  CHECKING: 'checking',
  CHOOSING: 'choosing',
  READY: 'ready',
  FAILED: 'failed',
} as const;

export const GUEST_CHOICE_TITLE_ID = 'guest-choice-title';
