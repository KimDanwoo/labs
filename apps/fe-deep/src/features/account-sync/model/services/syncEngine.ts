'use client';

import { replaceBookmarks } from '@entities/bookmark';
import { replaceCustomSets } from '@entities/custom-set';
import { replaceProgressStore } from '@entities/progress';
import {
  clearAccountOps,
  listAccountOps,
  readWriteCount,
  removeAccountOp,
  writeGeneration,
} from '@shared/lib/accountOutbox';
import { activeOwnerId } from '@shared/lib/accountScope';

import { fetchAccountSnapshot, sendAccountOp } from '@features/account-sync/api/accountApi';
import { SYNC_LOCK_PREFIX } from '@features/account-sync/config/sync';
import { classifyOpError } from '@features/account-sync/lib/classifyOpError';
import { parseAccountData } from '@features/account-sync/lib/parseAccountData';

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

async function flushOps(ownerId: string): Promise<'done' | 'pending' | 'stale'> {
  for (const op of listAccountOps(ownerId)) {
    const isCurrentOwner = activeOwnerId() === ownerId;
    if (!isCurrentOwner) return 'pending';
    const { error } = await sendAccountOp(op);
    if (!error) {
      removeAccountOp(op);
      continue;
    }
    const failure = classifyOpError(error.code);
    if (failure === 'stale') return 'stale';
    if (failure === 'retry') return 'pending';
    removeAccountOp(op);
  }
  return 'done';
}

async function pullSnapshot(ownerId: string): Promise<void> {
  const writesBefore = readWriteCount(ownerId);
  const { data, error } = await fetchAccountSnapshot();
  if (error) return;
  const isStillOwner = activeOwnerId() === ownerId;
  const hasNewWrites = readWriteCount(ownerId) !== writesBefore || listAccountOps(ownerId).length > 0;
  const isOutdated = !isStillOwner || hasNewWrites;
  if (isOutdated) return;
  const account = parseAccountData(data);
  if (!account) return;
  writeGeneration(ownerId, account.generation);
  replaceProgressStore(ownerId, account.progress);
  replaceBookmarks(ownerId, account.bookmarks);
  replaceCustomSets(ownerId, account.sets);
}

export function syncAccount(ownerId: string): Promise<void> {
  return withSyncLock(ownerId, async () => {
    const result = await flushOps(ownerId);
    if (result === 'stale') clearAccountOps(ownerId);
    if (result === 'pending') return;
    await pullSnapshot(ownerId);
  });
}

export function flushAccount(ownerId: string): Promise<void> {
  return withSyncLock(ownerId, async () => {
    const result = await flushOps(ownerId);
    if (result === 'stale') clearAccountOps(ownerId);
  });
}
