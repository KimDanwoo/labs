'use client';

import { useHavrutaContext } from '@features/havruta';
import { Button } from '@shared/ui/Button';

import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function LearnHavrutaLeave() {
  const { isFinished, stop } = useHavrutaContext();
  const { goToLearnStage } = useStudySessionContext();

  if (isFinished) return null;

  const handleLeave = () => {
    stop();
    goToLearnStage(LEARN_STAGE.study);
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleLeave} className="ml-auto px-2">
      배우러 가기
    </Button>
  );
}
