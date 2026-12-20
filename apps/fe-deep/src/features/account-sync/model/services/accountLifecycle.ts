'use client';

import { clearAccountStorage, listAccountOps } from '@shared/lib/accountOutbox';
import { activeOwnerId, setVerifiedOwner } from '@shared/lib/accountScope';

import { SIGN_OUT_FLUSH_TIMEOUT_MS } from '@features/account-sync/config/sync';
import { flushAccount, resetAccountData } from '@features/account-sync/model/services/syncEngine';

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function forgetAccount(): void {
  const ownerId = activeOwnerId();
  if (ownerId) clearAccountStorage(ownerId);
  setVerifiedOwner(null);
}

export async function flushBeforeSignOut(): Promise<number> {
  const ownerId = activeOwnerId();
  if (!ownerId) return 0;
  await Promise.race([flushAccount(ownerId), wait(SIGN_OUT_FLUSH_TIMEOUT_MS)]);
  return listAccountOps(ownerId).length;
}

export async function deleteFedeepData(): Promise<void> {
  const ownerId = activeOwnerId();
  if (ownerId) await resetAccountData(ownerId);
}
