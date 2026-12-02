'use client';

import { Button } from '@shared/ui/Button';

import { useGuestImport } from '@features/account-sync/model/hooks/useGuestImport';

export function GuestImportBanner() {
  const guestImport = useGuestImport();
  const { summary } = guestImport;
  const isHidden = !guestImport.shouldAsk || !summary;
  if (isHidden) return null;

  return (
    <aside
      role="dialog"
      aria-label="로그인 전 학습 기록 합치기"
      className="fixed inset-x-4 bottom-[calc(var(--footer-height,0px)+1rem)] z-50 mx-auto max-w-md rounded-xl border border-border/60 bg-background p-4 shadow-lg motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200"
    >
      <p className="text-sm">
        이 브라우저에 로그인 전 학습 기록이 있어요(체크 {summary.records}개 · 북마크 {summary.bookmarks}개 · 세트{' '}
        {summary.sets}개). <span className="font-semibold">{guestImport.nickname}</span> 계정에 합칠까요?
      </p>
      {guestImport.error ? (
        <p role="alert" className="mt-2 text-sm text-error">
          {guestImport.error.message}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={guestImport.handleImport} disabled={guestImport.isImporting}>
          {guestImport.isImporting ? '합치는 중…' : '합치기'}
        </Button>
        <Button size="sm" variant="ghost" onClick={guestImport.handleLater} disabled={guestImport.isImporting}>
          나중에
        </Button>
        <Button
          size="sm"
          variant={guestImport.isConfirmingDiscard ? 'destructive' : 'ghost'}
          onClick={guestImport.handleDiscard}
          disabled={guestImport.isImporting}
        >
          {guestImport.isConfirmingDiscard ? '정말 버리기' : '버리기'}
        </Button>
      </div>
    </aside>
  );
}
