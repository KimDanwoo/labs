import { SLOT_RELEASE_EVENT } from '@shared/config/accountStorage';
import type { GameSlot } from '@shared/lib/accountSlot';

const SLOT_LOCK_PREFIX = 'game-slot-use';
const claims = new Map<GameSlot, number>();

function slotLockName(slot: GameSlot): string {
  return `${SLOT_LOCK_PREFIX}:${slot}`;
}

function hasWebLocks(): boolean {
  return typeof navigator !== 'undefined' && 'locks' in navigator;
}

export function isSlotInUse(slot: GameSlot): boolean {
  return (claims.get(slot) ?? 0) > 0;
}

function holdSharedLock(slot: GameSlot): () => void {
  if (!hasWebLocks()) return () => undefined;
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  void navigator.locks.request(slotLockName(slot), { mode: 'shared' }, () => held).catch(() => undefined);
  return release;
}

export function claimSlot(slot: GameSlot): () => void {
  claims.set(slot, (claims.get(slot) ?? 0) + 1);
  const releaseLock = holdSharedLock(slot);
  return () => {
    releaseLock();
    const remaining = (claims.get(slot) ?? 1) - 1;
    claims.set(slot, remaining);
    if (remaining === 0) window.dispatchEvent(new Event(SLOT_RELEASE_EVENT));
  };
}

async function readLockedSlotNames(): Promise<string[]> {
  if (!hasWebLocks()) return [];
  try {
    const snapshot = await navigator.locks.query();
    return (snapshot.held ?? []).map((lock) => lock.name ?? '');
  } catch {
    return [];
  }
}

export async function readBusySlots(slots: readonly GameSlot[]): Promise<ReadonlySet<GameSlot>> {
  const lockedNames = await readLockedSlotNames();
  const isBusy = (slot: GameSlot) => isSlotInUse(slot) || lockedNames.includes(slotLockName(slot));
  return new Set(slots.filter(isBusy));
}

export function subscribeSlotRelease(listener: () => void): () => void {
  window.addEventListener(SLOT_RELEASE_EVENT, listener);
  return () => window.removeEventListener(SLOT_RELEASE_EVENT, listener);
}
