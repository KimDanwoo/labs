'use client';

import { DropdownMenuItem } from '@shared/ui/DropdownMenu';
import { LogIn } from 'lucide-react';

import { useLabAuth, useLoginHref } from '@repo/supabase/react';

export function LabAuthMenuItem() {
  const auth = useLabAuth();
  const href = useLoginHref();

  if (auth.status === 'signed-in') return <DropdownMenuItem disabled>{auth.user.nickname}님</DropdownMenuItem>;
  if (auth.status !== 'signed-out') return null;
  return (
    <DropdownMenuItem asChild>
      <a href={href}>
        <LogIn className="h-4 w-4 mr-2" />
        카카오로 로그인
      </a>
    </DropdownMenuItem>
  );
}
