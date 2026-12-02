import { SLOT_RELEASE_EVENT } from '@shared/config/accountStorage';
import type { GameSlot } from '@shared/lib/accountSlot';

const claims = new Map<GameSlot, number>();

export function isSlotInUse(slot: GameSlot): boolean {
  return (claims.get(slot) ?? 0) > 0;
}

export function claimSlot(slot: GameSlot): () => void {
  claims.set(slot, (claims.get(slot) ?? 0) + 1);
  return () => {
    const remaining = (claims.get(slot) ?? 1) - 1;
    claims.set(slot, remaining);
    if (remaining === 0) window.dispatchEvent(new Event(SLOT_RELEASE_EVENT));
  };
}

export function subscribeSlotRelease(listener: () => void): () => void {
  window.addEventListener(SLOT_RELEASE_EVENT, listener);
  return () => window.removeEventListener(SLOT_RELEASE_EVENT, listener);
}
