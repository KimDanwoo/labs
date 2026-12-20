'use client';

import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { useLabAuth } from '@repo/supabase/react';

import { deleteFedeepData } from '@features/account-sync';

export function AccountDataDelete() {
  const auth = useLabAuth();
  const [isConfirmed, setIsConfirmed] = useState(false);
  const deletion = useMutation({ mutationFn: deleteFedeepData, onSuccess: () => setIsConfirmed(false) });
  if (auth.status !== 'signed-in') return null;

  return (
    <Card>
      <h2 className="font-semibold">프딥 기록만 삭제</h2>
      <p className="text-sm text-muted-foreground">
        체크 기록·북마크·커스텀 세트가 지워져요. 계정과 게임 기록은 그대로예요.
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isConfirmed} onChange={(event) => setIsConfirmed(event.target.checked)} />
        프딥 기록이 지워지는 것을 확인했어요
      </label>
      {deletion.error ? (
        <p role="alert" className="text-sm text-error">
          {deletion.error.message}
        </p>
      ) : null}
      {deletion.isSuccess ? (
        <p role="status" className="text-sm">
          프딥 기록을 삭제했어요.
        </p>
      ) : null}
      <Button
        variant="outline"
        className="self-start"
        disabled={!isConfirmed || deletion.isPending}
        onClick={() => deletion.mutate()}
      >
        {deletion.isPending ? '삭제하는 중…' : '프딥 기록 삭제'}
      </Button>
    </Card>
  );
}
