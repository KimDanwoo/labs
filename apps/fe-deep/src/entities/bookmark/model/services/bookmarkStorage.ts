'use client';

import { ACCOUNT_OP } from '@shared/config/accountOps';
import { STORAGE_KEYS } from '@shared/config/storageKeys';
import { enqueueAccountOp } from '@shared/lib/accountOutbox';
import { emitDataChanged, ownerScopedKey, scopedKey } from '@shared/lib/accountScope';
import { readStorage, writeStorage } from '@shared/lib/browserStorage';

export function parseBookmarks(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is string => typeof id === 'string' && id.length > 0))];
  } catch {
    return [];
  }
}

export function readBookmarks(ownerId: string | null): string[] {
  return parseBookmarks(readStorage(ownerScopedKey(STORAGE_KEYS.BOOKMARKS, ownerId)));
}

export function replaceBookmarks(ownerId: string | null, bookmarks: string[]): void {
  writeStorage(ownerScopedKey(STORAGE_KEYS.BOOKMARKS, ownerId), JSON.stringify(bookmarks));
  emitDataChanged();
}

const NO_BOOKMARKS: string[] = [];
let snapshot: { raw: string | null; ids: string[] } | null = null;

export function getBookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  return parseBookmarks(readStorage(scopedKey(STORAGE_KEYS.BOOKMARKS)));
}

export function getBookmarksSnapshot(): string[] {
  const raw = readStorage(scopedKey(STORAGE_KEYS.BOOKMARKS));
  if (snapshot?.raw !== raw) snapshot = { raw, ids: parseBookmarks(raw) };
  return snapshot.ids;
}

export function getServerBookmarksSnapshot(): string[] {
  return NO_BOOKMARKS;
}

export function toggleBookmark(questionId: string): boolean {
  const bookmarks = getBookmarks();
  const isOn = !bookmarks.includes(questionId);
  const next = isOn ? [...bookmarks, questionId] : bookmarks.filter((id) => id !== questionId);
  writeStorage(scopedKey(STORAGE_KEYS.BOOKMARKS), JSON.stringify(next));
  enqueueAccountOp(ACCOUNT_OP.bookmark, { questionId, isOn });
  emitDataChanged();
  return isOn;
}

export function isBookmarked(questionId: string): boolean {
  return getBookmarks().includes(questionId);
}
