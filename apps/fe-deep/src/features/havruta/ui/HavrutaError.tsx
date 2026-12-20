'use client';

import { CircleAlert, RotateCcw } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function HavrutaError() {
  const { error, isStreaming, retry } = useHavrutaContext();

  if (!error) return null;

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-lg border border-error/30 bg-error-subtle px-3 py-2.5 text-sm text-error"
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
