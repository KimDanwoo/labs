import { KNOWN_STATE } from '@entities/progress';
import { DifficultyBadge } from '@entities/question';
import { cn } from '@shared/lib/cn';
import { Badge } from '@shared/ui/Badge';
import { StepDots } from '@shared/ui/StepDots';

import { SESSION_BADGES_CLASS } from '@views/learn/config/sessionLayout';
import { FALLBACK_DIFFICULTY } from '@views/learn/config/studyCard';
import { useSessionLayout } from '@views/learn/model/hooks/useSessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function StudySessionBadges() {
  const { currentQuestion, currentFollowUp, stepIndex, stepCount, storedKnownState } = useStudySessionContext();
  const isRecheckCard = storedKnownState === KNOWN_STATE.recheck;
  const layout = useSessionLayout();

  return (
    <div className={cn('flex items-center gap-2', SESSION_BADGES_CLASS[layout])}>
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
