import { SYNC_PHASE } from '@features/account-sync/config/sync';
import type { SyncPhase } from '@features/account-sync/model/types/sync';

let phase: SyncPhase = SYNC_PHASE.CHECKING;
const listeners = new Set<() => void>();

export function readSyncPhase(): SyncPhase {
  return phase;
}

export function readServerSyncPhase(): SyncPhase {
  return SYNC_PHASE.CHECKING;
}

export function setSyncPhase(next: SyncPhase): void {
  if (phase === next) return;
  phase = next;
  listeners.forEach((listener) => listener());
}

export function subscribeSyncPhase(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
