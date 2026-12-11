import {
  AUTH_LAPSE_ERROR_PREFIXES,
  OWNER_MISMATCH_CODE,
  PERMANENT_ERROR_CLASSES,
  STALE_GENERATION_CODE,
  UNREACHED_STATUS,
} from '@features/account-sync/config/sync';
import type { OpFailure } from '@features/account-sync/model/types/sync';

export interface OpRejection {
  code?: string;
  status?: number;
}

export function classifyOpError(code: string | undefined): OpFailure {
  if (code === STALE_GENERATION_CODE) return 'stale';
  if (code === OWNER_MISMATCH_CODE) return 'drop';
  const isPermanent = code !== undefined && PERMANENT_ERROR_CLASSES.some((prefix) => code.startsWith(prefix));
  return isPermanent ? 'drop' : 'retry';
}

export function countsTowardGivingUp({ code, status }: OpRejection): boolean {
  const isUnreached = status === UNREACHED_STATUS;
  const isAuthLapse = code !== undefined && AUTH_LAPSE_ERROR_PREFIXES.some((prefix) => code.startsWith(prefix));
  const isSessionProblem = isUnreached || isAuthLapse;
  return !isSessionProblem;
}
