import type { LearnContent } from '@entities/question';
import { LearnStudy } from '@features/learn-content';
import { Button } from '@shared/ui/Button';

import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { LearnHavrutaEntry } from '@views/learn/ui/session/learn/LearnHavrutaEntry';

interface LearnStudyStageProps {
  content: LearnContent;
}

export function LearnStudyStage({ content }: LearnStudyStageProps) {
  const { goToLearnStage } = useStudySessionContext();

  return (
    <div className="space-y-6">
      <LearnStudy content={content} />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => goToLearnStage(LEARN_STAGE.check)}>확인 문제 풀기</Button>
        <LearnHavrutaEntry />
      </div>
    </div>
  );
}
