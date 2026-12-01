'use client';

import { useSyncExternalStore } from 'react';

import { subscribeDataChanged } from '@shared/lib/accountScope';

let dataVersion = 0;

function subscribe(listener: () => void): () => void {
  return subscribeDataChanged(() => {
    dataVersion += 1;
    listener();
  });
}

function getVersion(): number {
  return dataVersion;
}

export function useDataVersion(): number {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}
