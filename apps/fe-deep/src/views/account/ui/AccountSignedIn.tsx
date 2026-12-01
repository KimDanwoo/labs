'use client';

import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';

import { AUTH_PATHS } from '@repo/supabase/sites';

import { useLabAuth } from '@repo/supabase/react';

export function AccountSignedIn() {
  const auth = useLabAuth();
  if (auth.status !== 'signed-in') return null;
  return (
    <Card>
      <p>
        <span className="font-semibold">{auth.user.nickname}</span>님, 카카오 계정으로 로그인되어 있어요.
      </p>
      <form action={AUTH_PATHS.logout} method="post">
        <Button type="submit" variant="outline">
          로그아웃
        </Button>
      </form>
    </Card>
  );
}
