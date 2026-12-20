'use client';

import { fetchSaveList, putSave } from '@features/account-sync/api/gameSaveApi';
import { MAX_CONFLICT_ROUNDS, MAX_DOC_BYTES, SYNC_ERROR, SYNC_LOCK_PREFIX } from '@features/account-sync/config/sync';
import { parsePutResult, parseSaveList } from '@features/account-sync/lib/parseServer';
import {
  clearLocalSlot,
  markEdited,
  readEditedAt,
  readLocalSlot,
  readMeta,
  readSlotMeta,
  writeLocalSlot,
  writeMeta,
  writeSlotMeta,
} from '@features/account-sync/model/services/slotStore';
import { listSlotCodecs } from '@features/account-sync/model/store/slotCodecs';
import type { LocalSlot, PutResult, SaveList, ServerSave, SlotMeta } from '@features/account-sync/model/types/sync';
import { activeOwnerId } from '@shared/lib/accountScope';
import type { GameSlot, SlotCodec, SlotWinner } from '@shared/lib/accountSlot';
import { readBusySlots } from '@shared/lib/slotUse';

export type PushOutcome = 'done' | 'pending' | 'reset';
export type PullOutcome = 'done' | 'failed' | 'reset';

export interface PushOptions {
  isLocalChosen?: boolean;
}

let inTabQueue: Promise<unknown> = Promise.resolve();
const unreadableSlots = new Set<GameSlot>();

export async function withSyncLock<T>(owner: string, task: () => Promise<T>): Promise<T> {
  const hasWebLocks = typeof navigator !== 'undefined' && 'locks' in navigator;
  if (hasWebLocks) return navigator.locks.request(`${SYNC_LOCK_PREFIX}:${owner}`, task);
  const run = inTabQueue.then(task, task);
  inTabQueue = run.catch(() => undefined);
  return run;
}

function isCurrentOwner(owner: string): boolean {
  return activeOwnerId() === owner;
}

function isDirty(local: LocalSlot, slotMeta: SlotMeta): boolean {
  const hasNothingToSave = local.isEmpty && slotMeta.version === 0;
  return !hasNothingToSave && local.hash !== slotMeta.syncedHash;
}

export function pickWinner(owner: string, codec: SlotCodec, local: LocalSlot, save: ServerSave | null): SlotWinner {
  if (!save) return 'local';
  const localSnapshot = { values: local.values, editedAt: readEditedAt(owner, codec.slot) };
  return codec.prefer(localSnapshot, { values: save.values, editedAt: save.savedAt });
}

async function isSlotBusy(slot: GameSlot): Promise<boolean> {
  return (await readBusySlots([slot])).has(slot);
}

export async function applyServerSave(owner: string, codec: SlotCodec, save: ServerSave, expectedHash: string) {
  const isBusy = await isSlotBusy(codec.slot);
  const isBlocked = isBusy || !isCurrentOwner(owner);
  if (isBlocked) return false;
  const isUnchanged = readLocalSlot(owner, codec).hash === expectedHash;
  if (!isUnchanged) return false;
  if (!writeLocalSlot(owner, codec, save.values)) return false;
  markEdited(owner, codec.slot, save.savedAt ?? new Date().toISOString());
  writeSlotMeta(owner, codec.slot, { version: save.version, syncedHash: readLocalSlot(owner, codec).hash });
  return true;
}

function isTooLarge(local: LocalSlot): boolean {
  return new TextEncoder().encode(JSON.stringify(local.values)).length > MAX_DOC_BYTES;
}

type PutAttempt = { outcome: PushOutcome } | { result: PutResult };

async function sendSlot(owner: string, generation: number, codec: SlotCodec, local: LocalSlot): Promise<PutAttempt> {
  const { data, error } = await putSave({
    owner,
    generation,
    slot: codec.slot,
    expectedVersion: readSlotMeta(owner, codec.slot).version,
    values: local.values,
    editedAt: readEditedAt(owner, codec.slot),
  });
  if (error?.code === SYNC_ERROR.GENERATION) return { outcome: 'reset' };
  const result = error ? null : parsePutResult(data, codec);
  const isUsable = result !== null && isCurrentOwner(owner);
  return isUsable ? { result } : { outcome: 'pending' };
}

function keepLocalOver(owner: string, codec: SlotCodec, version: number): 'retry' {
  const { syncedHash } = readSlotMeta(owner, codec.slot);
  writeSlotMeta(owner, codec.slot, { version, syncedHash });
  return 'retry';
}

async function settleConflict(
  owner: string,
  codec: SlotCodec,
  local: LocalSlot,
  result: PutResult,
  options: PushOptions,
): Promise<PushOutcome | 'retry'> {
  const save = result.isSaved ? null : result.save;
  const isUnreadable = save === null && result.version > 0;
  if (isUnreadable) {
    unreadableSlots.add(codec.slot);
    return 'pending';
  }
  const isLocalWinner = options.isLocalChosen || pickWinner(owner, codec, local, save) === 'local';
  if (isLocalWinner) return keepLocalOver(owner, codec, result.version);
  const isApplied = save ? await applyServerSave(owner, codec, save, local.hash) : false;
  return isApplied ? 'done' : 'pending';
}

async function pushOnce(
  owner: string,
  generation: number,
  codec: SlotCodec,
  options: PushOptions,
): Promise<PushOutcome | 'retry'> {
  const local = readLocalSlot(owner, codec);
  if (!isDirty(local, readSlotMeta(owner, codec.slot))) return 'done';
  const isBlocked = isTooLarge(local) || unreadableSlots.has(codec.slot);
  if (isBlocked) return 'pending';
  const attempt = await sendSlot(owner, generation, codec, local);
  if ('outcome' in attempt) return attempt.outcome;
  if (!attempt.result.isSaved) return settleConflict(owner, codec, local, attempt.result, options);
  writeSlotMeta(owner, codec.slot, { version: attempt.result.version, syncedHash: local.hash });
  return 'done';
}

export async function pushSlot(owner: string, codec: SlotCodec, options: PushOptions = {}): Promise<PushOutcome> {
  const generation = readMeta(owner).generation;
  if (generation === null) return 'pending';
  for (let round = 0; round < MAX_CONFLICT_ROUNDS; round += 1) {
    const outcome = await pushOnce(owner, generation, codec, options);
    if (outcome !== 'retry') return outcome;
  }
  return 'pending';
}

export async function fetchOwnSaves(owner: string): Promise<SaveList | null> {
  const { data, error } = await fetchSaveList(owner);
  if (error) return null;
  const list = parseSaveList(data, listSlotCodecs());
  const isOwnList = list?.owner === owner && isCurrentOwner(owner);
  if (!list) return null;
  if (!isOwnList) return null;
  unreadableSlots.clear();
  list.unreadable.forEach((slot) => unreadableSlots.add(slot));
  return list;
}

async function mergeServerSave(owner: string, codec: SlotCodec, save: ServerSave): Promise<void> {
  const slotMeta = readSlotMeta(owner, codec.slot);
  if (save.version <= slotMeta.version) return;
  const local = readLocalSlot(owner, codec);
  const shouldTakeServer = !isDirty(local, slotMeta) || pickWinner(owner, codec, local, save) === 'server';
  if (shouldTakeServer) {
    await applyServerSave(owner, codec, save, local.hash);
    return;
  }
  writeSlotMeta(owner, codec.slot, { version: save.version, syncedHash: slotMeta.syncedHash });
}

export async function pullSaves(owner: string): Promise<PullOutcome> {
  const list = await fetchOwnSaves(owner);
  if (!list) return 'failed';
  const meta = readMeta(owner);
  const isDeletedElsewhere = meta.generation !== null && list.generation > meta.generation;
  if (isDeletedElsewhere) return 'reset';
  const isStale = meta.generation !== null && list.generation < meta.generation;
  if (isStale) return 'failed';
  if (meta.generation === null) writeMeta(owner, { ...meta, generation: list.generation });
  for (const codec of listSlotCodecs()) {
    const save = list.saves.find((item) => item.slot === codec.slot);
    if (save) await mergeServerSave(owner, codec, save);
  }
  return 'done';
}

export function resetAfterRemoteDelete(owner: string): void {
  listSlotCodecs().forEach((codec) => clearLocalSlot(owner, codec));
  writeMeta(owner, { generation: null, isInitialized: true, slots: {} });
  window.location.reload();
}

async function pushAll(owner: string): Promise<PushOutcome> {
  for (const codec of listSlotCodecs()) {
    const outcome = await pushSlot(owner, codec);
    if (outcome === 'reset') return 'reset';
  }
  return 'done';
}

export function syncAccount(owner: string): Promise<void> {
  return withSyncLock(owner, async () => {
    const pulled = await pullSaves(owner);
    const pushed = pulled === 'reset' ? 'reset' : await pushAll(owner);
    if (pushed === 'reset') resetAfterRemoteDelete(owner);
  });
}

export function flushAccount(owner: string): Promise<void> {
  return withSyncLock(owner, async () => {
    const pushed = await pushAll(owner);
    if (pushed === 'reset') resetAfterRemoteDelete(owner);
  });
}

export function countUnsentSlots(owner: string): number {
  const isUnsent = (codec: SlotCodec) => isDirty(readLocalSlot(owner, codec), readSlotMeta(owner, codec.slot));
  return listSlotCodecs().filter(isUnsent).length;
}
