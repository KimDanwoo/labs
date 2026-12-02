'use client';

import { MessagesSquare } from 'lucide-react';

import { useHavrutaAvailability, useHavrutaContext } from '@features/havruta';
import { Button } from '@shared/ui/Button';

import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function LearnHavrutaEntry() {
  const isAvailable = useHavrutaAvailability();
  const { start } = useHavrutaContext();
  const { goToLearnStage } = useStudySessionContext();

  if (!isAvailable) return null;

  const handleStart = () => {
    start();
    goToLearnStage(LEARN_STAGE.havruta);
  };

  return (
    <Button variant="outline" onClick={handleStart} className="gap-2">
      <MessagesSquare />
      하브루타로 학습하기
    </Button>
  );
}
