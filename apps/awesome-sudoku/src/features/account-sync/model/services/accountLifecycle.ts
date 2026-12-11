'use client';

import { deleteGameData } from '@features/account-sync/api/gameSaveApi';
import { SIGN_OUT_FLUSH_TIMEOUT_MS } from '@features/account-sync/config/sync';
import {
  announceReset,
  clearLocalSlot,
  removeMeta,
  removeResetMark,
  writeMeta,
} from '@features/account-sync/model/services/slotStore';
import { countUnsentSlots, flushAccount, withSyncLock } from '@features/account-sync/model/services/syncEngine';
import { listSlotCodecs } from '@features/account-sync/model/store/slotCodecs';
import { activeOwnerId, markedOwnerId, setVerifiedOwner } from '@shared/lib/accountScope';
import { clearOwnerSavedGames } from '@shared/lib/savedGame';

function clearOwnerCache(owner: string): void {
  listSlotCodecs().forEach((codec) => clearLocalSlot(owner, codec));
  removeMeta(owner);
  removeResetMark(owner);
  clearOwnerSavedGames(owner);
}

export function forgetAccount(): void {
  const owner = activeOwnerId() ?? markedOwnerId();
  if (owner) clearOwnerCache(owner);
  setVerifiedOwner(null);
}

export function adoptOwner(owner: string | null): void {
  const previous = markedOwnerId();
  const isOtherAccount = previous !== null && owner !== null && previous !== owner;
  if (isOtherAccount) clearOwnerCache(previous);
  setVerifiedOwner(owner);
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function flushBeforeSignOut(): Promise<number> {
  const owner = activeOwnerId();
  if (!owner) return 0;
  await Promise.race([flushAccount(owner).catch(() => undefined), wait(SIGN_OUT_FLUSH_TIMEOUT_MS)]);
  return countUnsentSlots(owner);
}

export function deleteAllGameData(): Promise<void> {
  const owner = activeOwnerId();
  if (!owner) return Promise.reject(new Error('로그인한 뒤에 삭제할 수 있어요.'));
  return withSyncLock(owner, async () => {
    const { data, error } = await deleteGameData(owner);
    if (error) throw new Error('게임 기록을 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    listSlotCodecs().forEach((codec) => clearLocalSlot(owner, codec));
    clearOwnerSavedGames(owner);
    const generation = typeof data === 'number' ? data : null;
    writeMeta(owner, { generation, isInitialized: true, slots: {} });
    announceReset(owner);
  });
}
