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

function copyGuestSlot(owner: string, codec: SlotCodec, baseVersion: number): string | null {
  const guest = readLocalSlot(null, codec);
  if (!writeLocalSlot(owner, codec, guest.values)) return null;
  markEdited(owner, codec.slot, readEditedAt(null, codec.slot) ?? new Date().toISOString());
  writeSlotMeta(owner, codec.slot, { version: baseVersion, syncedHash: null });
  return guest.hash;
}

async function moveGuestSlot(owner: string, codec: SlotCodec, baseVersion: number, isChosen: boolean): Promise<void> {
  const guestHash = copyGuestSlot(owner, codec, baseVersion);
  if (guestHash === null) return;
  const outcome = await pushSlot(owner, codec, { isLocalChosen: isChosen });
  const isGuestUnchanged = readLocalSlot(null, codec).hash === guestHash;
  const canClearGuest = outcome === 'done' && isGuestUnchanged;
  if (canClearGuest) clearLocalSlot(null, codec);
}

function hasGuestSlot(codec: SlotCodec): boolean {
  return !readLocalSlot(null, codec).isEmpty;
}

async function takeAccountSlot(owner: string, codec: SlotCodec, save: ServerSave | undefined): Promise<void> {
  const isApplied = save ? await applyServerSave(owner, codec, save, readLocalSlot(owner, codec).hash) : true;
  if (isApplied) clearLocalSlot(null, codec);
}

async function settleSlot(owner: string, list: SaveList, codec: SlotCodec, choice: GuestChoice): Promise<void> {
  if (list.unreadable.includes(codec.slot)) return;
  const save = findSave(list, codec);
  const isDeviceChosen = choice === GUEST_CHOICE.DEVICE;
  const shouldUseGuest = hasGuestSlot(codec) && (isDeviceChosen || !save);
  if (shouldUseGuest) {
    await moveGuestSlot(owner, codec, save?.version ?? 0, isDeviceChosen);
    return;
  }
  await takeAccountSlot(owner, codec, save);
}

async function settleGuestSlots(owner: string, list: SaveList, choice: GuestChoice): Promise<void> {
  writeMeta(owner, { ...readMeta(owner), generation: list.generation });
  for (const codec of listSlotCodecs()) await settleSlot(owner, list, codec, choice);
  writeMeta(owner, { ...readMeta(owner), isInitialized: true });
}

export function runInitialSync(owner: string): Promise<InitialSyncResult> {
  return withSyncLock(owner, async () => {
    const list = await fetchOwnSaves(owner);
    if (!list) return 'failed';
    const hasGuest = listSlotCodecs().some(hasGuestSlot);
    const hasAccountRecords = list.saves.length + list.unreadable.length > 0;
    const shouldAskChoice = hasGuest && hasAccountRecords;
    if (shouldAskChoice) return 'choose';
    await settleGuestSlots(owner, list, GUEST_CHOICE.DEVICE);
    return 'ready';
  });
}

export function resolveGuestChoice(owner: string, choice: GuestChoice): Promise<boolean> {
  return withSyncLock(owner, async () => {
    const list = await fetchOwnSaves(owner);
    if (!list) return false;
    await settleGuestSlots(owner, list, choice);
    return true;
  });
}
