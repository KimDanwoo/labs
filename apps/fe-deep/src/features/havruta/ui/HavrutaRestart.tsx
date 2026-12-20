'use client';

import { MessagesSquare } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function HavrutaRestart() {
  const { messages, status, start } = useHavrutaContext();
  const isStalled = status === 'idle' && messages.length === 0;

  if (!isStalled) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-border/70 px-3 py-2.5">
      <p className="min-w-0 flex-1 text-sm text-muted-foreground">짝의 첫 질문을 멈췄어요.</p>
      <Button variant="outline" size="sm" onClick={start} className="gap-1.5">
        <MessagesSquare />짝 다시 부르기
      </Button>
    </div>
  );
}
