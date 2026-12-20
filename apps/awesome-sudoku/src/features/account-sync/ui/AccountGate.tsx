'use client';

import { SYNC_PHASE } from '@features/account-sync/config/sync';
import { useSyncPhase } from '@features/account-sync/model/hooks/useSyncPhase';
import { SyncRetry } from '@features/account-sync/ui/SyncRetry';
import type { GameSlot } from '@shared/lib/accountSlot';
import { useSlotClaim } from '@shared/lib/useSlotClaim';
import type { ReactNode } from 'react';

interface AccountGateProps {
  slot: GameSlot;
  children: ReactNode;
}

export function AccountGate({ slot, children }: AccountGateProps) {
  const phase = useSyncPhase();
  const isReady = phase === SYNC_PHASE.READY;
  useSlotClaim(slot, isReady);
  if (isReady) return children;
  if (phase === SYNC_PHASE.FAILED) return <SyncRetry />;
  return (
    <p role="status" className="py-24 text-center text-sm text-text-secondary">
      기록을 불러오는 중이에요
    </p>
  );
}
