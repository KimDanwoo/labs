'use client';

import { CircleAlert, RotateCcw } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { useAskAiContext } from '@features/ask-ai/model/hooks/useAskAiContext';

export function AskAiError() {
  const { error, isStreaming, retry } = useAskAiContext();

  if (!error) return null;

  return (
    <div
      role="alert"
      className="flex shrink-0 flex-wrap items-center gap-3 rounded-lg border border-error/30 bg-error-subtle px-3 py-2.5 text-sm text-error"
    >
      <CircleAlert aria-hidden className="size-4 shrink-0" />
      <p className="min-w-0 flex-1">{error}</p>
      <Button variant="outline" size="sm" onClick={retry} disabled={isStreaming} className="gap-1.5">
        <RotateCcw />
        다시 시도
      </Button>
    </div>
  );
}
