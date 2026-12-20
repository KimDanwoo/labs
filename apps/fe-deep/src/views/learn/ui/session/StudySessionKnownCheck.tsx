import { Check } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { selectedVariant } from '@views/learn/lib/selectedVariant';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function StudySessionKnownCheck() {
  const { isFlipped, isLastStep, isKnownChecked, toggleKnown } = useStudySessionContext();
  const isJudging = isFlipped && isLastStep;

  if (!isJudging) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <Button
        variant={selectedVariant(isKnownChecked)}
        size="lg"
        aria-pressed={isKnownChecked}
        onClick={toggleKnown}
        className="gap-2 transition-colors duration-200"
      >
        <Check className="h-4 w-4" />
        알았어요
      </Button>
      <p className="text-sm text-muted-foreground">
        {isKnownChecked ? '다음 학습에서 빼고, 7일 뒤에 다시 확인해요.' : '체크하지 않으면 다음 학습에 다시 나와요.'}
      </p>
    </div>
  );
}
