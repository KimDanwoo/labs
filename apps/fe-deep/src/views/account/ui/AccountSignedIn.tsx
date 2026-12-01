'use client';

import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';

import { AUTH_PATHS } from '@repo/supabase/sites';

import { useLabAuth } from '@repo/supabase/react';

import { flushBeforeSignOut, forgetAccount } from '@features/account-sync';
import type { FormEvent } from 'react';

function unsentSignOutMessage(count: number): string {
  return `아직 저장되지 않은 기록이 ${count}건 있어요. 로그아웃하면 사라져요. 그래도 로그아웃할까요?`;
}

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
    <Card>
      <p>
        <span className="font-semibold">{auth.user.nickname}</span>님, 카카오 계정으로 로그인되어 있어요.
      </p>
      <form action={AUTH_PATHS.logout} method="post" onSubmit={handleSignOut}>
        <Button type="submit" variant="outline">
          로그아웃
        </Button>
      </form>
    </Card>
  );
}
