'use client';

import type { GameSlot } from '@shared/lib/accountSlot';
import { claimSlot } from '@shared/lib/slotUse';
import { useEffect } from 'react';

export function useSlotClaim(slot: GameSlot, isActive: boolean): void {
  useEffect(() => {
    if (!isActive) return undefined;
    return claimSlot(slot);
  }, [slot, isActive]);
}
