'use client';

import { SYNC_PHASE } from '@features/account-sync/config/sync';
import { cancelScheduledFlushes, handleLocalWrite } from '@features/account-sync/model/services/flushScheduler';
import { resolveOwner } from '@features/account-sync/model/services/ownerResolution';
import { isResetKey } from '@features/account-sync/model/services/slotStore';
import { flushAccount, syncAccount } from '@features/account-sync/model/services/syncEngine';
import { readSyncPhase } from '@features/account-sync/model/store/syncStatus';
import { activeOwnerId, markedOwnerId, subscribeLocalWrite } from '@shared/lib/accountScope';
import { subscribeSlotRelease } from '@shared/lib/slotUse';
import { useEffect } from 'react';

import { readSupabaseEnv } from '@repo/supabase/env';
import { useLabAuth } from '@repo/supabase/react';

function isSyncReady(): boolean {
  return readSyncPhase() === SYNC_PHASE.READY;
}

function syncCurrentOwner(): void {
  const owner = activeOwnerId();
  const canSync = owner !== null && isSyncReady();
  if (canSync) void syncAccount(owner).catch(() => undefined);
}

function flushCurrentOwner(): void {
  const owner = activeOwnerId();
  const canFlush = owner !== null && isSyncReady();
  if (canFlush) void flushAccount(owner).catch(() => undefined);
}

function handleVisibilityChange(): void {
  if (document.visibilityState === 'hidden') flushCurrentOwner();
}

function handleStorage(event: StorageEvent): void {
  if (isResetKey(event.key)) window.location.reload();
}

function subscribeSyncTriggers(): () => void {
  const stopWrites = subscribeLocalWrite((base) => handleLocalWrite(activeOwnerId(), base, isSyncReady()));
  const stopRelease = subscribeSlotRelease(syncCurrentOwner);
  window.addEventListener('focus', syncCurrentOwner);
  window.addEventListener('storage', handleStorage);
  window.addEventListener('online', syncCurrentOwner);
  window.addEventListener('pagehide', flushCurrentOwner);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  return () => {
    stopWrites();
    stopRelease();
    cancelScheduledFlushes();
    window.removeEventListener('focus', syncCurrentOwner);
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('online', syncCurrentOwner);
    window.removeEventListener('pagehide', flushCurrentOwner);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}

export function useAccountSync(): void {
  const auth = useLabAuth();
  const userId = auth.status === 'signed-in' ? auth.user.id : null;
  const isUnreachable = auth.status === 'unavailable' && readSupabaseEnv() !== null;

  useEffect(() => {
    if (auth.status === 'loading') return;
    const owner = isUnreachable ? markedOwnerId() : userId;
    resolveOwner(owner, !isUnreachable);
  }, [auth.status, userId, isUnreachable]);

  useEffect(subscribeSyncTriggers, []);
}
