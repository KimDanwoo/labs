'use client';

import { GUEST_CHOICE } from '@features/account-sync/config/sync';
import {
  clearLocalSlot,
  markEdited,
  readEditedAt,
  readLocalSlot,
  readMeta,
  writeLocalSlot,
  writeMeta,
  writeSlotMeta,
} from '@features/account-sync/model/services/slotStore';
import {
  applyServerSave,
  fetchOwnSaves,
  pushSlot,
  withSyncLock,
} from '@features/account-sync/model/services/syncEngine';
import { listSlotCodecs } from '@features/account-sync/model/store/slotCodecs';
import type { GuestChoice, SaveList, ServerSave } from '@features/account-sync/model/types/sync';
import type { SlotCodec } from '@shared/lib/accountSlot';

export type InitialSyncResult = 'ready' | 'choose' | 'failed';

function findSave(list: SaveList, codec: SlotCodec): ServerSave | undefined {
  return list.saves.find((save) => save.slot === codec.slot);
}

function copyGuestSlot(owner: string, codec: SlotCodec, baseVersion: number): string {
  const guest = readLocalSlot(null, codec);
  writeLocalSlot(owner, codec, guest.values);
  markEdited(owner, codec.slot, readEditedAt(null, codec.slot) ?? new Date().toISOString());
  writeSlotMeta(owner, codec.slot, { version: baseVersion, syncedHash: null });
  return guest.hash;
}

async function pushAndClearGuest(owner: string, codec: SlotCodec, guestHash: string): Promise<void> {
  const outcome = await pushSlot(owner, codec);
  const isGuestUnchanged = readLocalSlot(null, codec).hash === guestHash;
  const canClearGuest = outcome === 'done' && isGuestUnchanged;
  if (canClearGuest) clearLocalSlot(null, codec);
}

function takeServer(owner: string, codec: SlotCodec, save: ServerSave): void {
  applyServerSave(owner, codec, save, readLocalSlot(owner, codec).hash);
}

function markInitialized(owner: string, generation: number): void {
  writeMeta(owner, { ...readMeta(owner), generation, isInitialized: true });
}

function hasGuestSlot(codec: SlotCodec): boolean {
  return !readLocalSlot(null, codec).isEmpty;
}

async function moveGuestSlots(owner: string, list: SaveList, choice: GuestChoice): Promise<void> {
  for (const codec of listSlotCodecs()) {
    const save = findSave(list, codec);
    const shouldUseGuest = hasGuestSlot(codec) && (choice === GUEST_CHOICE.DEVICE || !save);
    if (shouldUseGuest) {
      const guestHash = copyGuestSlot(owner, codec, save?.version ?? 0);
      await pushAndClearGuest(owner, codec, guestHash);
      continue;
    }
    if (save) takeServer(owner, codec, save);
    clearLocalSlot(null, codec);
  }
}

export function runInitialSync(owner: string): Promise<InitialSyncResult> {
  return withSyncLock(owner, async () => {
    const list = await fetchOwnSaves(owner);
    if (!list) return 'failed';
    const hasGuest = listSlotCodecs().some(hasGuestSlot);
    const shouldAskChoice = hasGuest && list.saves.length > 0;
    if (shouldAskChoice) return 'choose';
    markInitialized(owner, list.generation);
    await moveGuestSlots(owner, list, GUEST_CHOICE.DEVICE);
    return 'ready';
  });
}

export function resolveGuestChoice(owner: string, choice: GuestChoice): Promise<boolean> {
  return withSyncLock(owner, async () => {
    const list = await fetchOwnSaves(owner);
    if (!list) return false;
    markInitialized(owner, list.generation);
    await moveGuestSlots(owner, list, choice);
    return true;
  });
}
