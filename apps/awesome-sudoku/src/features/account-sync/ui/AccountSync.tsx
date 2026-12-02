'use client';

import { useAccountSync } from '@features/account-sync/model/hooks/useAccountSync';
import { GuestChoiceDialog } from '@features/account-sync/ui/GuestChoiceDialog';

export function AccountSync() {
  useAccountSync();
  return <GuestChoiceDialog />;
}
