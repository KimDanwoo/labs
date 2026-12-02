'use client';

import { retryInitialSync } from '@features/account-sync/model/services/ownerResolution';
import { Button } from '@shared/ui/button';

export function SyncRetry() {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-24 text-center text-sm text-text-secondary">
      <p>계정 기록을 불러오지 못했어요. 네트워크를 확인하고 다시 시도해 주세요.</p>
      <Button type="button" variant="weak" size="m" onClick={retryInitialSync}>
        다시 시도
      </Button>
    </div>
  );
}
