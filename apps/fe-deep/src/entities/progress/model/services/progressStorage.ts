'use client';
import { emptyProgressStore, migrateLegacyProgress, parseProgressStore } from '@entities/progress/lib/storedProgress';
import type { ProgressStore } from '@entities/progress/model/types/types';
import { STORAGE_KEYS } from '@shared/config/storageKeys';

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
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(store));
}

function migrateOnce(): ProgressStore {
  const legacy = readKey(STORAGE_KEYS.LEGACY_PROGRESS);
  const migrated = migrateLegacyProgress(legacy === UNREADABLE ? null : legacy);
  saveProgressStore(migrated);
  return migrated;
}

export function getProgressStore(): ProgressStore {
  if (typeof window === 'undefined') return emptyProgressStore();
  const raw = readKey(STORAGE_KEYS.PROGRESS);
  if (raw === UNREADABLE) return emptyProgressStore();
  if (raw === null) return migrateOnce();
  const { store, isRepaired } = parseProgressStore(raw);
  if (isRepaired) saveProgressStore(store);
  return store;
}
