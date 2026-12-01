'use client';

import { useAccountSync } from '@features/account-sync/model/hooks/useAccountSync';
import { GuestImportBanner } from '@features/account-sync/ui/GuestImportBanner';

export function AccountSync() {
  useAccountSync();
  return <GuestImportBanner />;
}
