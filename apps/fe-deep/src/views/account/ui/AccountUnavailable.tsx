'use client';

import { useLabAuth } from '@repo/supabase/react';

export function AccountUnavailable() {
  const auth = useLabAuth();
  if (auth.status !== 'unavailable') return null;
  return <p className="text-sm text-muted-foreground">이 환경에서는 로그인을 쓸 수 없어요.</p>;
}
