import { SYNC_EDITED_PREFIX, SYNC_META_PREFIX, SYNC_RESET_PREFIX } from '@features/account-sync/config/sync';
import { hashText } from '@features/account-sync/lib/hashText';
import type { AccountMeta, LocalSlot, SlotMeta } from '@features/account-sync/model/types/sync';
import { ownerScopedKey } from '@shared/lib/accountScope';
import type { GameSlot, SlotCodec, SlotValues } from '@shared/lib/accountSlot';

const EMPTY_META: AccountMeta = { generation: null, isInitialized: false, slots: {} };
const EMPTY_SLOT_META: SlotMeta = { version: 0, syncedHash: null };

function readText(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeText(key: string, text: string): void {
  window.localStorage.setItem(key, text);
}

function removeText(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    return;
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export function readLocalSlot(owner: string | null, codec: SlotCodec): LocalSlot {
  const entries = codec.keys
    .map((key) => [key, readText(ownerScopedKey(key, owner))] as const)
    .filter((entry): entry is readonly [string, string] => entry[1] !== null);
  const values = Object.fromEntries(entries.map(([key, text]) => [key, parseJson(text)]));
  const canonical = entries.map(([key, text]) => `${key}=${text}`).join('\n');
  return { values, hash: hashText(canonical), isEmpty: entries.length === 0 };
}

function restoreTexts(backup: readonly (readonly [string, string | null])[]): void {
  backup.forEach(([key, text]) => {
    if (text === null) removeText(key);
    else writeText(key, text);
  });
}

export function writeLocalSlot(owner: string | null, codec: SlotCodec, values: SlotValues): boolean {
  const keys = codec.keys.map((key) => ownerScopedKey(key, owner));
  const backup = keys.map((key) => [key, readText(key)] as const);
  try {
    codec.keys.forEach((key, index) => {
      const target = keys[index] ?? key;
      if (key in values) writeText(target, JSON.stringify(values[key]));
      else removeText(target);
    });
    return true;
  } catch {
    restoreTexts(backup);
    return false;
  }
}

export function clearLocalSlot(owner: string | null, codec: SlotCodec): void {
  codec.keys.forEach((key) => removeText(ownerScopedKey(key, owner)));
  removeText(editedKey(owner, codec.slot));
}

function metaKey(owner: string): string {
  return `${SYNC_META_PREFIX}:${owner}`;
}

function editedKey(owner: string | null, slot: GameSlot): string {
  return `${SYNC_EDITED_PREFIX}:${owner ?? 'guest'}:${slot}`;
}

function isAccountMeta(value: unknown): value is AccountMeta {
  const isObject = typeof value === 'object' && value !== null;
  return isObject && 'slots' in value && 'isInitialized' in value && 'generation' in value;
}

export function readMeta(owner: string): AccountMeta {
  const parsed = parseJson(readText(metaKey(owner)) ?? '');
  return isAccountMeta(parsed) ? parsed : EMPTY_META;
}

export function writeMeta(owner: string, meta: AccountMeta): void {
  writeText(metaKey(owner), JSON.stringify(meta));
}

export function readSlotMeta(owner: string, slot: GameSlot): SlotMeta {
  return readMeta(owner).slots[slot] ?? EMPTY_SLOT_META;
}

export function writeSlotMeta(owner: string, slot: GameSlot, slotMeta: SlotMeta): void {
  const meta = readMeta(owner);
  writeMeta(owner, { ...meta, slots: { ...meta.slots, [slot]: slotMeta } });
}

export function removeMeta(owner: string): void {
  removeText(metaKey(owner));
}

export function readEditedAt(owner: string | null, slot: GameSlot): string | null {
  return readText(editedKey(owner, slot));
}

export function markEdited(owner: string | null, slot: GameSlot, at: string): void {
  try {
    writeText(editedKey(owner, slot), at);
  } catch {
    return;
  }
}

export function announceReset(owner: string): void {
  try {
    writeText(`${SYNC_RESET_PREFIX}:${owner}`, new Date().toISOString());
  } catch {
    return;
  }
}

export function isResetKey(key: string | null): boolean {
  return key?.startsWith(`${SYNC_RESET_PREFIX}:`) ?? false;
}

export function removeResetMark(owner: string): void {
  removeText(`${SYNC_RESET_PREFIX}:${owner}`);
}
