'use client';
import { emptyProgressStore, migrateLegacyProgress, parseProgressStore } from '@entities/progress/lib/storedProgress';
import type { ProgressStore } from '@entities/progress/model/types/types';
import { STORAGE_KEYS } from '@shared/config/storageKeys';
import { activeOwnerId, emitDataChanged, ownerScopedKey, scopedKey } from '@shared/lib/accountScope';

const UNREADABLE = Symbol('unreadable');

function readKey(key: string): string | null | typeof UNREADABLE {
  try {
    return localStorage.getItem(key);
  } catch {
    return UNREADABLE;
  }
}

export function saveProgressStore(store: ProgressStore) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(scopedKey(STORAGE_KEYS.PROGRESS), JSON.stringify(store));
}

export function replaceProgressStore(ownerId: string | null, store: ProgressStore) {
  localStorage.setItem(ownerScopedKey(STORAGE_KEYS.PROGRESS, ownerId), JSON.stringify(store));
  emitDataChanged();
}

function migrateOnce(): ProgressStore {
  const legacy = readKey(STORAGE_KEYS.LEGACY_PROGRESS);
  const migrated = migrateLegacyProgress(legacy === UNREADABLE ? null : legacy);
  saveProgressStore(migrated);
  return migrated;
}

function readLegacyProgress(): ProgressStore {
  const legacy = readKey(STORAGE_KEYS.LEGACY_PROGRESS);
  return migrateLegacyProgress(legacy === UNREADABLE ? null : legacy);
}

export function readProgressStore(ownerId: string | null): ProgressStore {
  const raw = readKey(ownerScopedKey(STORAGE_KEYS.PROGRESS, ownerId));
  if (raw === UNREADABLE) return emptyProgressStore();
  if (raw !== null) return parseProgressStore(raw).store;
  return ownerId === null ? readLegacyProgress() : emptyProgressStore();
}

export function getProgressStore(): ProgressStore {
  if (typeof window === 'undefined') return emptyProgressStore();
  const isAccount = activeOwnerId() !== null;
  const raw = readKey(scopedKey(STORAGE_KEYS.PROGRESS));
  if (raw === UNREADABLE) return emptyProgressStore();
  if (raw === null) return isAccount ? emptyProgressStore() : migrateOnce();
  const { store, isRepaired } = parseProgressStore(raw);
  if (isRepaired) saveProgressStore(store);
  return store;
}
