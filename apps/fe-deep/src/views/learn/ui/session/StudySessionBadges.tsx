import { DifficultyBadge } from '@entities/question';
import { Badge } from '@shared/ui/Badge';
import { StepDots } from '@shared/ui/StepDots';

import { FALLBACK_DIFFICULTY } from '@views/learn/config/studyCard';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function StudySessionBadges() {
  const { currentQuestion, currentFollowUp, stepIndex, stepCount, isRecheckCard } = useStudySessionContext();

  return (
    <div className="flex items-center gap-2 mb-5">
      {currentFollowUp ? (
        <Badge className="text-xs">꼬꼬무</Badge>
      ) : (
        <DifficultyBadge difficulty={currentQuestion?.difficulty ?? FALLBACK_DIFFICULTY} />
      )}
      {!currentFollowUp && currentQuestion?.sub_category && (
        <Badge variant="secondary" className="text-xs">
          {currentQuestion.sub_category}
        </Badge>
      )}
      {isRecheckCard && (
        <Badge variant="warning" className="text-xs">
          아직 기억나나요?
        </Badge>
      )}
      {stepCount > 1 && <StepDots stepIndex={stepIndex} stepCount={stepCount} />}
    </div>
  );
}
