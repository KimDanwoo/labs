'use client';

import { AUTH_NOTICE_TEXT, useAuthNotice } from '@repo/supabase/react';

export function AccountNotice() {
  const notice = useAuthNotice();
  if (!notice) return null;
  return (
    <p role="status" className="rounded-2xl bg-weak px-4 py-3 text-sm text-text-primary">
      {AUTH_NOTICE_TEXT[notice]}
    </p>
  );
}
