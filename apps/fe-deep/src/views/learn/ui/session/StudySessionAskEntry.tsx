'use client';

import { Sparkles } from 'lucide-react';

import { useAskAiAvailability, useAskAiContext } from '@features/ask-ai';
import { Button } from '@shared/ui/Button';

import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function StudySessionAskEntry() {
  const isAvailable = useAskAiAvailability();
  const { isOpen, open } = useAskAiContext();
  const { isHavrutaStage } = useStudySessionContext();
  const canAsk = isAvailable && !isOpen && !isHavrutaStage;

  if (!canAsk) return null;

  return (
    <Button variant="outline" size="lg" onClick={open} className="mt-4 w-full gap-2">
      <Sparkles />
      AI에게 질문하기
    </Button>
  );
}
