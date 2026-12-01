'use client';

import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';

import { AUTH_PATHS, DELETE_CONFIRM_FIELD, DELETE_CONFIRM_VALUE } from '@repo/supabase/sites';

import { useLabAuth } from '@repo/supabase/react';

import { forgetAccount } from '@features/account-sync';

export function AccountDelete() {
  const auth = useLabAuth();
  if (auth.status !== 'signed-in') return null;
  return (
    <Card className="border-error/40">
      <h2 className="font-semibold">계정 삭제</h2>
      <p className="text-sm text-muted-foreground">
        프딥과 Danwoo Lab 게임의 기록, 그리고 계정이 함께 지워져요. 되돌릴 수 없어요.
      </p>
      <form action={AUTH_PATHS.deleteAccount} method="post" onSubmit={forgetAccount} className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name={DELETE_CONFIRM_FIELD} value={DELETE_CONFIRM_VALUE} required />
          모든 기록이 지워지는 것을 확인했어요
        </label>
        <Button type="submit" variant="destructive" className="self-start">
          계정 삭제
        </Button>
      </form>
    </Card>
  );
}
