'use client';

import { useSyncExternalStore } from 'react';

import { activeOwnerId, subscribeDataChanged } from '@shared/lib/accountScope';

function serverOwner(): string | null {
  return null;
}

export function useActiveOwner(): string | null {
  return useSyncExternalStore(subscribeDataChanged, activeOwnerId, serverOwner);
}
