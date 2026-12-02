'use client';

import { SYNC_PHASE } from '@features/account-sync/config/sync';
import { resolveGuestChoice } from '@features/account-sync/model/services/guestImport';
import { setSyncPhase } from '@features/account-sync/model/store/syncStatus';
import type { GuestChoice } from '@features/account-sync/model/types/sync';
import { activeOwnerId } from '@shared/lib/accountScope';
import { useMutation } from '@tanstack/react-query';

async function chooseGuestRecords(choice: GuestChoice): Promise<void> {
  const owner = activeOwnerId();
  if (!owner) return;
  const isDone = await resolveGuestChoice(owner, choice);
  if (!isDone) throw new Error('기록을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.');
}

export function useGuestChoice() {
  return useMutation({
    mutationFn: chooseGuestRecords,
    onSuccess: () => setSyncPhase(SYNC_PHASE.READY),
  });
}
