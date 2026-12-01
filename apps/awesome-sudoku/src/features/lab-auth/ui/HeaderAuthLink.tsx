'use client';

import { buttonClassName, ButtonLink } from '@shared/ui/button';

import { ACCOUNT_PATH } from '@features/lab-auth/config/labAuth';
import { useLabAuth, useLoginHref } from '@repo/supabase/react';

export function HeaderAuthLink() {
  const auth = useLabAuth();
  const href = useLoginHref();

  if (auth.status === 'signed-in') {
    return (
      <ButtonLink href={ACCOUNT_PATH} variant="weak" size="s" className="max-w-32 truncate">
        {auth.user.nickname}
      </ButtonLink>
    );
  }
  if (auth.status !== 'signed-out') return null;
  return (
    <a href={href} className={buttonClassName({ variant: 'weak', size: 's' })}>
      로그인
    </a>
  );
}
