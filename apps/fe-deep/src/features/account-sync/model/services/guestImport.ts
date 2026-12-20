'use client';

import { readBookmarks, replaceBookmarks } from '@entities/bookmark';
import { readCustomSets, replaceCustomSets } from '@entities/custom-set';
import { emptyProgressStore, readProgressStore, replaceProgressStore } from '@entities/progress';
import { ACCOUNT_SCOPED_KEYS, STORAGE_KEYS } from '@shared/config/storageKeys';
import { ownerScopedKey } from '@shared/lib/accountScope';
import { readStorage, removeStorage, writeStorage } from '@shared/lib/browserStorage';

import { importLocalRecords } from '@features/account-sync/api/accountApi';
import { buildImportPayload, type GuestData } from '@features/account-sync/lib/guestPayload';
import { syncAccount } from '@features/account-sync/model/services/syncEngine';

interface PendingImport {
  importId: string;
  fingerprint: string;
}

function guestFingerprint(): string {
  return JSON.stringify([...ACCOUNT_SCOPED_KEYS, STORAGE_KEYS.LEGACY_PROGRESS].map(readStorage));
}

function pendingKey(ownerId: string): string {
  return ownerScopedKey(STORAGE_KEYS.IMPORT, ownerId);
}

function readPending(ownerId: string): PendingImport | null {
  try {
    const value: unknown = JSON.parse(readStorage(pendingKey(ownerId)) ?? 'null');
    const isPending = typeof value === 'object' && value !== null && 'importId' in value && 'fingerprint' in value;
    return isPending ? (value as PendingImport) : null;
  } catch {
    return null;
  }
}

export function readGuestData(): GuestData {
  return { progress: readProgressStore(null), bookmarks: readBookmarks(null), sets: readCustomSets(null) };
}

export function clearGuestData(): void {
  replaceProgressStore(null, emptyProgressStore());
  replaceBookmarks(null, []);
  replaceCustomSets(null, []);
}

export async function importGuestData(ownerId: string): Promise<void> {
  const fingerprint = guestFingerprint();
  const pending = readPending(ownerId);
  const importId = pending?.fingerprint === fingerprint ? pending.importId : crypto.randomUUID();
  writeStorage(pendingKey(ownerId), JSON.stringify({ importId, fingerprint }));

  const { error } = await importLocalRecords(ownerId, importId, buildImportPayload(readGuestData()));
  if (error) throw new Error('기록을 합치지 못했어요. 잠시 뒤 다시 시도해 주세요.');

  const isGuestUnchanged = guestFingerprint() === fingerprint;
  if (isGuestUnchanged) clearGuestData();
  removeStorage(pendingKey(ownerId));
  await syncAccount(ownerId);
}
