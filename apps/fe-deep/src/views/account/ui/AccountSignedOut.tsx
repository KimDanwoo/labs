'use client';

import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { LogIn } from 'lucide-react';

import { useLabAuth, useLoginHref } from '@repo/supabase/react';

export function AccountSignedOut() {
  const auth = useLabAuth();
  const href = useLoginHref();
  if (auth.status !== 'signed-out') return null;
  return (
    <Card>
      <p className="text-sm text-muted-foreground">
        카카오 계정으로 로그인하면 프딥과 Danwoo Lab 게임에서 같은 계정을 써요.
      </p>
      <Button asChild className="gap-2">
        <a href={href}>
          <LogIn />
          카카오로 로그인
        </a>
      </Button>
    </Card>
  );
}
