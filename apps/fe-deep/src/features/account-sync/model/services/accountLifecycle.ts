'use client';

import { replaceBookmarks } from '@entities/bookmark';
import { replaceCustomSets } from '@entities/custom-set';
import { emptyProgressStore, replaceProgressStore } from '@entities/progress';
import { clearAccountOps, clearAccountStorage } from '@shared/lib/accountOutbox';
import { activeOwnerId, setVerifiedOwner } from '@shared/lib/accountScope';

import { deleteAccountData } from '@features/account-sync/api/accountApi';
import { SIGN_OUT_FLUSH_TIMEOUT_MS } from '@features/account-sync/config/sync';
import { flushAccount, syncAccount } from '@features/account-sync/model/services/syncEngine';

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function forgetAccount(): void {
  const ownerId = activeOwnerId();
  if (ownerId) clearAccountStorage(ownerId);
  setVerifiedOwner(null);
}

export async function prepareSignOut(): Promise<void> {
  const ownerId = activeOwnerId();
  if (ownerId) await Promise.race([flushAccount(ownerId), wait(SIGN_OUT_FLUSH_TIMEOUT_MS)]);
  forgetAccount();
}

export async function deleteFedeepData(): Promise<void> {
  const ownerId = activeOwnerId();
  if (!ownerId) return;
  const { error } = await deleteAccountData();
  if (error) throw new Error('프딥 기록을 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
  clearAccountOps(ownerId);
  replaceProgressStore(ownerId, emptyProgressStore());
  replaceBookmarks(ownerId, []);
  replaceCustomSets(ownerId, []);
  await syncAccount(ownerId);
}
