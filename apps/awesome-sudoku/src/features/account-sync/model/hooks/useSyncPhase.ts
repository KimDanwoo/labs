'use client';

import { readServerSyncPhase, readSyncPhase, subscribeSyncPhase } from '@features/account-sync/model/store/syncStatus';
import type { SyncPhase } from '@features/account-sync/model/types/sync';
import { useSyncExternalStore } from 'react';

export function useSyncPhase(): SyncPhase {
  return useSyncExternalStore(subscribeSyncPhase, readSyncPhase, readServerSyncPhase);
}
