'use client';

import { buttonClassName } from '@shared/ui/button';
import { Card } from '@shared/ui/card';

import { useLabAuth, useLoginHref } from '@repo/supabase/react';

export function AccountSignedOut() {
  const auth = useLabAuth();
  const href = useLoginHref();
  if (auth.status !== 'signed-out') return null;
  return (
    <Card className="flex flex-col gap-4">
      <p className="text-sm text-text-secondary">카카오 계정으로 로그인하면 게임과 프딥에서 같은 계정을 써요.</p>
      <a href={href} className={buttonClassName({ variant: 'fill', size: 'm' }, 'self-start')}>
        카카오로 로그인
      </a>
    </Card>
  );
}
