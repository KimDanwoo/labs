'use client';

import { useEffect } from 'react';

import { useLabAuth } from '@repo/supabase/react';

import { OUTBOX_CHANGED_EVENT } from '@shared/config/storageKeys';
import { clearAccountStorage, listAccountOps } from '@shared/lib/accountOutbox';
import { activeOwnerId, parkOwner, setVerifiedOwner, storedOwnerId } from '@shared/lib/accountScope';

import { OUTBOX_FLUSH_DELAY_MS } from '@features/account-sync/config/sync';
import { flushAccount, syncAccount } from '@features/account-sync/model/services/syncEngine';

function adoptOwner(userId: string): void {
  const previous = activeOwnerId() ?? storedOwnerId();
  const isSwitching = previous !== null && previous !== userId;
  if (isSwitching) clearAccountStorage(previous);
  setVerifiedOwner(userId);
  void syncAccount(userId);
}

function dropOwner(): void {
  const previous = activeOwnerId() ?? storedOwnerId();
  const hasUnsentOps = previous !== null && listAccountOps(previous).length > 0;
  if (hasUnsentOps) {
    parkOwner();
    return;
  }
  if (previous) clearAccountStorage(previous);
  setVerifiedOwner(null);
}

function watchSyncTriggers(userId: string): () => void {
  let flushTimer: ReturnType<typeof setTimeout> | undefined;
  const handleOutbox = () => {
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => void flushAccount(userId), OUTBOX_FLUSH_DELAY_MS);
  };
  const handleResume = () => {
    const isVisible = document.visibilityState === 'visible';
    if (isVisible) void syncAccount(userId);
  };
  window.addEventListener(OUTBOX_CHANGED_EVENT, handleOutbox);
  window.addEventListener('online', handleResume);
  document.addEventListener('visibilitychange', handleResume);
  return () => {
    clearTimeout(flushTimer);
    window.removeEventListener(OUTBOX_CHANGED_EVENT, handleOutbox);
    window.removeEventListener('online', handleResume);
    document.removeEventListener('visibilitychange', handleResume);
  };
}

export function useAccountSync(): void {
  const auth = useLabAuth();
  const userId = auth.status === 'signed-in' ? auth.user.id : null;
  const isSignedOut = auth.status === 'signed-out';

  useEffect(() => {
    if (userId) adoptOwner(userId);
  }, [userId]);

  useEffect(() => {
    if (isSignedOut) dropOwner();
  }, [isSignedOut]);

  useEffect(() => {
    if (!userId) return undefined;
    return watchSyncTriggers(userId);
  }, [userId]);
}
