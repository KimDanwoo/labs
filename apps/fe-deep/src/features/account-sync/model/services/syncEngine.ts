'use client';

import { replaceBookmarks } from '@entities/bookmark';
import { replaceCustomSets } from '@entities/custom-set';
import { emptyProgressStore, replaceProgressStore } from '@entities/progress';
import {
  clearAccountOps,
  listAccountOps,
  readGeneration,
  readWriteCount,
  recordFailedAttempt,
  removeAccountOp,
  removeStaleOps,
  writeGeneration,
  type AccountOp,
} from '@shared/lib/accountOutbox';
import { activeOwnerId } from '@shared/lib/accountScope';

import { deleteAccountData, fetchAccountSnapshot, sendAccountOp } from '@features/account-sync/api/accountApi';
import { MAX_REJECTED_ATTEMPTS, SYNC_LOCK_PREFIX } from '@features/account-sync/config/sync';
import {
  classifyOpError,
  countsTowardGivingUp,
  hasOutlivedUnreached,
  type OpRejection,
} from '@features/account-sync/lib/classifyOpError';
import { parseAccountData } from '@features/account-sync/lib/parseAccountData';
import type { AccountData } from '@features/account-sync/model/types/sync';

type FlushResult = 'done' | 'pending' | 'stale';

let inTabQueue: Promise<void> = Promise.resolve();

async function withSyncLock(ownerId: string, task: () => Promise<void>): Promise<void> {
  const hasWebLocks = typeof navigator !== 'undefined' && 'locks' in navigator;
  if (hasWebLocks) {
    await navigator.locks.request(`${SYNC_LOCK_PREFIX}:${ownerId}`, task);
    return;
  }
  const run = inTabQueue.then(task, task);
  inTabQueue = run.catch(() => undefined);
  await run;
}

function isBrowserOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine;
}

function settleRejectedOp(op: AccountOp, rejection: OpRejection, now: number): FlushResult | 'next' {
  const failure = classifyOpError(rejection.code);
  if (failure === 'stale') {
    removeStaleOps(op.ownerId, op.generation);
    return 'stale';
  }
  if (failure === 'drop') {
    removeAccountOp(op);
    return 'next';
  }
  const isOutlived = hasOutlivedUnreached(rejection, now - op.createdAt, isBrowserOnline());
  const isGivingUp = countsTowardGivingUp(rejection) && recordFailedAttempt(op) >= MAX_REJECTED_ATTEMPTS;
  const shouldDrop = isOutlived || isGivingUp;
  if (shouldDrop) {
    removeAccountOp(op);
    return 'next';
  }
  return 'pending';
}

async function flushOps(ownerId: string): Promise<FlushResult> {
  for (const op of listAccountOps(ownerId)) {
    const isCurrentOwner = activeOwnerId() === ownerId;
    if (!isCurrentOwner) return 'pending';
    const { error, status } = await sendAccountOp(op);
    if (!error) {
      removeAccountOp(op);
      continue;
    }
    const result = settleRejectedOp(op, { code: error.code, status }, Date.now());
    if (result !== 'next') return result;
  }
  return 'done';
}

function writeAccountData(ownerId: string, account: AccountData): void {
  try {
    replaceProgressStore(ownerId, account.progress);
    replaceBookmarks(ownerId, account.bookmarks);
    replaceCustomSets(ownerId, account.sets);
    writeGeneration(ownerId, account.generation);
  } catch {
    return;
  }
}

async function pullSnapshot(ownerId: string): Promise<void> {
  const writesBefore = readWriteCount(ownerId);
  const { data, error } = await fetchAccountSnapshot();
  if (error) return;
  const isStillOwner = activeOwnerId() === ownerId;
  const hasNewWrites = readWriteCount(ownerId) !== writesBefore || listAccountOps(ownerId).length > 0;
  const account = parseAccountData(data);
  const localGeneration = readGeneration(ownerId);
  const isOlderThanLocal = account !== null && localGeneration !== null && account.generation < localGeneration;
  const isUsable = isStillOwner && !hasNewWrites && account !== null && !isOlderThanLocal;
  if (isUsable) writeAccountData(ownerId, account);
}

async function flushUntilSettled(ownerId: string): Promise<FlushResult> {
  const first = await flushOps(ownerId);
  return first === 'stale' ? flushOps(ownerId) : first;
}

export function syncAccount(ownerId: string): Promise<void> {
  return withSyncLock(ownerId, async () => {
    const result = await flushUntilSettled(ownerId);
    if (result === 'done') await pullSnapshot(ownerId);
  });
}

export function flushAccount(ownerId: string): Promise<void> {
  return withSyncLock(ownerId, async () => {
    await flushUntilSettled(ownerId);
  });
}

export function resetAccountData(ownerId: string): Promise<void> {
  return withSyncLock(ownerId, async () => {
    const { data, error } = await deleteAccountData();
    if (error) throw new Error('프딥 기록을 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    clearAccountOps(ownerId);
    replaceProgressStore(ownerId, emptyProgressStore());
    replaceBookmarks(ownerId, []);
    replaceCustomSets(ownerId, []);
    if (typeof data === 'number') writeGeneration(ownerId, data);
    await pullSnapshot(ownerId);
  });
}
