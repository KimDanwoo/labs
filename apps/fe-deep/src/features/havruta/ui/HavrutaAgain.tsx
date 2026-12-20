'use client';

import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@shared/ui/Button';

import { hasLearnerMessage } from '@features/havruta/lib/havrutaConversation';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function HavrutaAgain() {
  const { messages, isFinished, isWrappingUp, restart } = useHavrutaContext();
  const [isConfirming, setIsConfirming] = useState(false);
  const hasConversation = hasLearnerMessage(messages) || isFinished;
  const isHidden = !hasConversation || isWrappingUp;

  const handleRestart = () => {
    setIsConfirming(false);
    restart();
  };
  const handleAsk = () => (isFinished ? handleRestart() : setIsConfirming(true));

  if (isHidden) return null;
  if (isConfirming) {
    return (
      <div role="group" aria-label="처음부터 다시 하기 확인" className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">대화를 지우고 처음부터 할까요?</span>
        <Button size="sm" variant="destructive" onClick={handleRestart}>
          처음부터
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setIsConfirming(false)}>
          취소
        </Button>
      </div>
    );
  }
  return (
    <Button variant="ghost" size="sm" onClick={handleAsk} className="gap-1.5 px-2">
      <RotateCcw />
      다시 하기
    </Button>
  );
}
