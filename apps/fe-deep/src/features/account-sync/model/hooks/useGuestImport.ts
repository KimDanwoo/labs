'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { useLabAuth } from '@repo/supabase/react';

import { useDataVersion } from '@shared/lib/useDataVersion';

import { IMPORT_LATER_PREFIX } from '@features/account-sync/config/sync';
import { hasGuestData, summarizeGuest } from '@features/account-sync/lib/guestPayload';
import { clearGuestData, importGuestData, readGuestData } from '@features/account-sync/model/services/guestImport';
import type { GuestSummary } from '@features/account-sync/model/types/sync';

function laterKey(ownerId: string): string {
  return `${IMPORT_LATER_PREFIX}:${ownerId}`;
}

function isDeferredInThisTab(ownerId: string): boolean {
  try {
    return sessionStorage.getItem(laterKey(ownerId)) !== null;
  } catch {
    return false;
  }
}

function readSummary(ownerId: string | null): GuestSummary | null {
  if (!ownerId) return null;
  const guest = readGuestData();
  return hasGuestData(guest) ? summarizeGuest(guest) : null;
}

export function useGuestImport() {
  const auth = useLabAuth();
  const ownerId = auth.status === 'signed-in' ? auth.user.id : null;
  const nickname = auth.status === 'signed-in' ? auth.user.nickname : '';
  useDataVersion();
  const [deferredOwner, setDeferredOwner] = useState<string | null>(null);
  const [isConfirmingDiscard, setIsConfirmingDiscard] = useState(false);
  const summary = readSummary(ownerId);
  const importing = useMutation({ mutationFn: (owner: string) => importGuestData(owner) });

  const isDeferred = ownerId !== null && (deferredOwner === ownerId || isDeferredInThisTab(ownerId));
  const shouldAsk = summary !== null && !isDeferred;

  const handleImport = () => {
    if (ownerId) importing.mutate(ownerId);
  };
  const handleLater = () => {
    if (!ownerId) return;
    sessionStorage.setItem(laterKey(ownerId), '1');
    setDeferredOwner(ownerId);
  };
  const handleDiscard = () => {
    if (isConfirmingDiscard) clearGuestData();
    setIsConfirmingDiscard(!isConfirmingDiscard);
  };

  return {
    shouldAsk,
    summary,
    nickname,
    isImporting: importing.isPending,
    error: importing.error,
    isConfirmingDiscard,
    handleImport,
    handleLater,
    handleDiscard,
    handleCancelDiscard: () => setIsConfirmingDiscard(false),
  };
}
