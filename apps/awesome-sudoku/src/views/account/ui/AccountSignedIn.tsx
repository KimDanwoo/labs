'use client';

import { Button } from '@shared/ui/button';
import { Card } from '@shared/ui/card';

import { AUTH_PATHS } from '@repo/supabase/sites';

import { useLabAuth } from '@repo/supabase/react';

export function AccountSignedIn() {
  const auth = useLabAuth();
  if (auth.status !== 'signed-in') return null;
  return (
    <Card className="flex flex-col gap-4">
      <p>
        <span className="font-semibold">{auth.user.nickname}</span>님, 카카오 계정으로 로그인되어 있어요.
      </p>
      <form action={AUTH_PATHS.logout} method="post">
        <Button type="submit" variant="weak" size="m">
          로그아웃
        </Button>
      </form>
    </Card>
  );
}
