import type { LearnContent } from '@entities/question';
import { Button } from '@shared/ui/Button';

import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { LearnHavrutaEntry } from '@views/learn/ui/session/learn/LearnHavrutaEntry';
import { QuickCheckQuiz } from '@views/learn/ui/session/learn/QuickCheckQuiz';

interface LearnCheckStageProps {
  content: LearnContent;
}

export function LearnCheckStage({ content }: LearnCheckStageProps) {
  const { goToLearnStage } = useStudySessionContext();

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">방금 배운 걸 바로 꺼내 보세요.</p>
      {content.checks.map((check) => (
        <QuickCheckQuiz key={check.type === 'order' ? check.prompt : check.text} check={check} />
      ))}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => goToLearnStage(LEARN_STAGE.recall)}>이제 설명해 보기</Button>
        <Button variant="ghost" onClick={() => goToLearnStage(LEARN_STAGE.study)}>
          배우기 다시 보기
        </Button>
        <LearnHavrutaEntry />
      </div>
    </div>
  );
}
