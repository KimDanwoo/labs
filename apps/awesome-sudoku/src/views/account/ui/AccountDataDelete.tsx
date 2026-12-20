'use client';

import { Button } from '@shared/ui/button';
import { Card } from '@shared/ui/card';
import { useMutation } from '@tanstack/react-query';
import { useState, type ChangeEvent } from 'react';

import { useLabAuth } from '@repo/supabase/react';

import { deleteAllGameData } from '@features/account-sync';

export function AccountDataDelete() {
  const auth = useLabAuth();
  const [isConfirmed, setIsConfirmed] = useState(false);
  const deletion = useMutation({ mutationFn: deleteAllGameData, onSuccess: () => setIsConfirmed(false) });
  if (auth.status !== 'signed-in') return null;

  const isDisabled = !isConfirmed || deletion.isPending;
  const handleConfirm = (event: ChangeEvent<HTMLInputElement>) => setIsConfirmed(event.target.checked);
  const handleDelete = () => deletion.mutate();
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">게임 기록만 삭제</h2>
      <p className="text-sm text-text-secondary">
        고스톱 전적·지갑·스토리, 단어 맞추기, 스도쿠 진행 판이 지워져요. 계정과 프딥 기록은 그대로예요.
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isConfirmed} onChange={handleConfirm} />
        게임 기록이 지워지는 것을 확인했어요
      </label>
      {deletion.isError && (
        <p role="alert" className="text-sm text-error">
          {deletion.error.message}
        </p>
      )}
      {deletion.isSuccess && (
        <p role="status" className="text-sm">
          게임 기록을 삭제했어요.
        </p>
      )}
      <Button type="button" variant="weak" size="m" className="self-start" disabled={isDisabled} onClick={handleDelete}>
        {deletion.isPending ? '삭제하는 중…' : '게임 기록 삭제'}
      </Button>
    </Card>
  );
}
