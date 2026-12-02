'use client';

import { Button } from '@shared/ui/Button';

import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function LearnHavrutaNeedsMore() {
  const { goToLearnStage, handleFlip } = useStudySessionContext();

  const handleReveal = () => {
    goToLearnStage(LEARN_STAGE.recall);
    handleFlip();
  };

  return (
    <div className="space-y-3 border-t border-border/50 pt-4">
      <p className="text-sm text-muted-foreground">
        빈 곳이 보여요. 배우러 가기에서 학습 카드로 채운 뒤 다시 설명해 봐요.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => goToLearnStage(LEARN_STAGE.study)}>배우러 가기</Button>
        <Button variant="ghost" onClick={handleReveal}>
          바로 답 보기
        </Button>
      </div>
    </div>
  );
}
