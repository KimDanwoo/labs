'use client';

import { LoaderCircle, NotebookPen } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { hasLearnerMessage } from '@features/havruta/lib/havrutaConversation';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function HavrutaWrapUp() {
  const { messages, isStreaming, isWrappingUp, isFinished, wrapUp } = useHavrutaContext();
  const isHidden = isFinished || !hasLearnerMessage(messages);

  if (isHidden) return null;
  if (isWrappingUp) {
    return (
      <Button variant="outline" size="sm" disabled className="gap-1.5">
        <LoaderCircle className="motion-safe:animate-spin" />
        정리하는 중…
      </Button>
    );
  }
  return (
    <Button variant="outline" size="sm" onClick={wrapUp} disabled={isStreaming} className="gap-1.5">
      <NotebookPen />
      정리하기
    </Button>
  );
}
