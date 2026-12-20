'use client';

import { INITIAL_SYNC_TIMEOUT_MS, SYNC_PHASE } from '@features/account-sync/config/sync';
import { adoptOwner } from '@features/account-sync/model/services/accountLifecycle';
import { runInitialSync, type InitialSyncResult } from '@features/account-sync/model/services/guestImport';
import { readMeta } from '@features/account-sync/model/services/slotStore';
import { syncAccount } from '@features/account-sync/model/services/syncEngine';
import { readSyncPhase, setSyncPhase } from '@features/account-sync/model/store/syncStatus';
import { activeOwnerId } from '@shared/lib/accountScope';

const UNRESOLVED = Symbol('unresolved');

let resolvedOwner: string | null | typeof UNRESOLVED = UNRESOLVED;

const RESULT_PHASE = {
  choose: SYNC_PHASE.CHOOSING,
  ready: SYNC_PHASE.READY,
  failed: SYNC_PHASE.FAILED,
} as const;

function finishInitialSync(result: InitialSyncResult): void {
  const isWaiting = readSyncPhase() !== SYNC_PHASE.READY;
  if (isWaiting) setSyncPhase(RESULT_PHASE[result]);
}

function startInitialSync(owner: string): void {
  setSyncPhase(SYNC_PHASE.CHECKING);
  const timer = setTimeout(() => setSyncPhase(SYNC_PHASE.FAILED), INITIAL_SYNC_TIMEOUT_MS);
  runInitialSync(owner)
    .catch((): InitialSyncResult => 'failed')
    .then((result) => {
      clearTimeout(timer);
      finishInitialSync(result);
    });
}

export function retryInitialSync(): void {
  const owner = activeOwnerId();
  if (owner) startInitialSync(owner);
}

function resolveFirstOwner(owner: string | null): void {
  adoptOwner(owner);
  if (!owner) {
    setSyncPhase(SYNC_PHASE.READY);
    return;
  }
  if (readMeta(owner).isInitialized) {
    setSyncPhase(SYNC_PHASE.READY);
    void syncAccount(owner).catch(() => undefined);
    return;
  }
  startInitialSync(owner);
}

export function resolveOwner(owner: string | null, isKnown: boolean): void {
  if (resolvedOwner === UNRESOLVED) {
    resolvedOwner = owner;
    resolveFirstOwner(owner);
    return;
  }
  const hasChanged = resolvedOwner !== owner;
  const shouldSwitch = hasChanged && isKnown;
  if (!shouldSwitch) return;
  resolvedOwner = owner;
  adoptOwner(owner);
  window.location.reload();
}
