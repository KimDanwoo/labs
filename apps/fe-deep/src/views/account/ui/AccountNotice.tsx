'use client';

import { AUTH_NOTICE_TEXT, useAuthNotice } from '@repo/supabase/react';

export function AccountNotice() {
  const notice = useAuthNotice();
  if (!notice) return null;
  return (
    <p role="status" className="rounded-lg border border-border/60 bg-muted px-4 py-3 text-sm">
      {AUTH_NOTICE_TEXT[notice]}
    </p>
  );
}
