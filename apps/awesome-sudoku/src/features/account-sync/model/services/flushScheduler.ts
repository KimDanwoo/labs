'use client';

import { FLUSH_DELAY_MS } from '@features/account-sync/config/sync';
import { markEdited } from '@features/account-sync/model/services/slotStore';
import { flushAccount } from '@features/account-sync/model/services/syncEngine';
import { findCodecByKey } from '@features/account-sync/model/store/slotCodecs';
import type { GameSlot } from '@shared/lib/accountSlot';

const timers = new Map<GameSlot, ReturnType<typeof setTimeout>>();

function scheduleFlush(owner: string, slot: GameSlot): void {
  if (timers.has(slot)) return;
  const timer = setTimeout(() => {
    timers.delete(slot);
    void flushAccount(owner).catch(() => undefined);
  }, FLUSH_DELAY_MS[slot]);
  timers.set(slot, timer);
}

export function cancelScheduledFlushes(): void {
  timers.forEach((timer) => clearTimeout(timer));
  timers.clear();
}

export function handleLocalWrite(owner: string | null, base: string, canSync: boolean): void {
  const codec = findCodecByKey(base);
  if (!codec) return;
  const isTimedKey = !codec.untimedKeys.includes(base);
  if (isTimedKey) markEdited(owner, codec.slot, new Date().toISOString());
  const shouldSchedule = owner !== null && canSync;
  if (shouldSchedule) scheduleFlush(owner, codec.slot);
}
