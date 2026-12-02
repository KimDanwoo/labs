'use client';

import { Check } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function LearnHavrutaEnough() {
  const { isKnownChecked, toggleKnown, goToLearnStage, handleFlip } = useStudySessionContext();

  const handleKnownReveal = () => {
    if (!isKnownChecked) toggleKnown();
    goToLearnStage(LEARN_STAGE.recall);
    handleFlip();
  };

  return (
    <div className="space-y-3 border-t border-border/50 pt-4">
      <p className="text-sm text-muted-foreground">
        내 말로 충분히 설명했어요. 모범 답변과 비교해 보고 &lsquo;알았어요&rsquo;로 남겨 두세요.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleKnownReveal} className="gap-2">
          <Check />
          알았어요 체크하고 답 보기
        </Button>
        <Button variant="ghost" onClick={() => goToLearnStage(LEARN_STAGE.study)}>
          배우러 가기
        </Button>
      </div>
    </div>
  );
}
