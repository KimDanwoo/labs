import {
  OWNER_MISMATCH_CODE,
  PERMANENT_ERROR_CLASSES,
  STALE_GENERATION_CODE,
} from '@features/account-sync/config/sync';
import type { OpFailure } from '@features/account-sync/model/types/sync';

export function classifyOpError(code: string | undefined): OpFailure {
  if (code === STALE_GENERATION_CODE) return 'stale';
  if (code === OWNER_MISMATCH_CODE) return 'drop';
  const isPermanent = code !== undefined && PERMANENT_ERROR_CLASSES.some((prefix) => code.startsWith(prefix));
  return isPermanent ? 'drop' : 'retry';
}

export function isServerRejection(code: string | undefined): boolean {
  const isUnreached = code === undefined || code === '';
  return !isUnreached;
}
