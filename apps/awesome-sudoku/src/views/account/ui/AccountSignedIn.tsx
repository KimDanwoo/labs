'use client';

import { Button } from '@shared/ui/button';
import { Card } from '@shared/ui/card';

import { AUTH_PATHS } from '@repo/supabase/sites';

import { useLabAuth } from '@repo/supabase/react';

import { flushBeforeSignOut, forgetAccount } from '@features/account-sync';
import type { FormEvent } from 'react';

import { unsentSignOutMessage } from '@views/account/lib/unsentSignOutMessage';

export function AccountSignedIn() {
  const auth = useLabAuth();
  if (auth.status !== 'signed-in') return null;

  const handleSignOut = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const unsentCount = await flushBeforeSignOut();
    const isLeavingUnsent = unsentCount > 0;
    const isCancelled = isLeavingUnsent && !window.confirm(unsentSignOutMessage(unsentCount));
    if (isCancelled) return;
    forgetAccount();
    form.submit();
  };
  return (
    <Card className="flex flex-col gap-4">
      <p>
        <span className="font-semibold">{auth.user.nickname}</span>님, 카카오 계정으로 로그인되어 있어요.
      </p>
      <form action={AUTH_PATHS.logout} method="post" onSubmit={handleSignOut}>
        <Button type="submit" variant="weak" size="m">
          로그아웃
        </Button>
      </form>
    </Card>
  );
}
