'use client';

import { INITIAL_SYNC_TIMEOUT_MS, SYNC_PHASE } from '@features/account-sync/config/sync';
import { adoptOwner } from '@features/account-sync/model/services/accountLifecycle';
import { runInitialSync } from '@features/account-sync/model/services/guestImport';
import { readMeta } from '@features/account-sync/model/services/slotStore';
import { syncAccount } from '@features/account-sync/model/services/syncEngine';
import { readSyncPhase, setSyncPhase } from '@features/account-sync/model/store/syncStatus';

const UNRESOLVED = Symbol('unresolved');

let resolvedOwner: string | null | typeof UNRESOLVED = UNRESOLVED;

function finishInitialSync(result: string): void {
  const isStillChecking = readSyncPhase() === SYNC_PHASE.CHECKING;
  if (!isStillChecking) return;
  setSyncPhase(result === 'choose' ? SYNC_PHASE.CHOOSING : SYNC_PHASE.READY);
}

function startInitialSync(owner: string): void {
  const timer = setTimeout(() => setSyncPhase(SYNC_PHASE.READY), INITIAL_SYNC_TIMEOUT_MS);
  runInitialSync(owner)
    .catch(() => 'failed')
    .then((result) => {
      clearTimeout(timer);
      finishInitialSync(result);
    });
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
