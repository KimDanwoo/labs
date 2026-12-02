'use client';

import { GUEST_CHOICE, GUEST_CHOICE_TITLE_ID, SYNC_PHASE } from '@features/account-sync/config/sync';
import { useGuestChoice } from '@features/account-sync/model/hooks/useGuestChoice';
import { useSyncPhase } from '@features/account-sync/model/hooks/useSyncPhase';
import { Button } from '@shared/ui/button';
import { Card } from '@shared/ui/card';

export function GuestChoiceDialog() {
  const phase = useSyncPhase();
  const choice = useGuestChoice();
  if (phase !== SYNC_PHASE.CHOOSING) return null;

  const handleDevice = () => choice.mutate(GUEST_CHOICE.DEVICE);
  const handleAccount = () => choice.mutate(GUEST_CHOICE.ACCOUNT);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby={GUEST_CHOICE_TITLE_ID}
        className="flex w-full max-w-[420px] flex-col gap-4"
      >
        <h2 id={GUEST_CHOICE_TITLE_ID} className="text-lg font-bold">
          어느 기록으로 이어서 할까요?
        </h2>
        <p className="text-sm text-text-secondary">
          이 기기에 로그인 전 게임 기록이 있고, 계정에도 기록이 있어요. 두 곳에 모두 있는 게임은 고른 쪽 기록으로
          이어지고 다른 쪽 기록은 지워져요. 한쪽에만 있는 게임 기록은 그대로 옮겨져요.
        </p>
        {choice.isError && (
          <p role="alert" className="text-sm text-error">
            {choice.error.message}
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" variant="fill" size="m" disabled={choice.isPending} onClick={handleDevice}>
            이 기기 기록으로
          </Button>
          <Button type="button" variant="weak" size="m" disabled={choice.isPending} onClick={handleAccount}>
            계정 기록으로
          </Button>
        </div>
      </Card>
    </div>
  );
}
