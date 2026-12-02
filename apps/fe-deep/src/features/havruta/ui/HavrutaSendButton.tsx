'use client';

import { ArrowUp, Square } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

interface HavrutaSendButtonProps {
  canSend: boolean;
}

export function HavrutaSendButton({ canSend }: HavrutaSendButtonProps) {
  const { isStreaming, stop } = useHavrutaContext();

  if (isStreaming) {
    return (
      <Button type="button" variant="outline" size="sm" onClick={stop} className="gap-1.5">
        <Square className="size-3 fill-current" />
        멈추기
      </Button>
    );
  }
  return (
    <Button type="submit" size="sm" disabled={!canSend} className="gap-1.5">
      <ArrowUp />
      보내기
    </Button>
  );
}
