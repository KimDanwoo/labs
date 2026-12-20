'use client';

import { useSyncExternalStore } from 'react';

import { getBookmarksSnapshot, getServerBookmarksSnapshot } from '@entities/bookmark/model/services/bookmarkStorage';
import { subscribeDataChanged } from '@shared/lib/accountScope';

export function useBookmarkIds(): string[] {
  return useSyncExternalStore(subscribeDataChanged, getBookmarksSnapshot, getServerBookmarksSnapshot);
}
