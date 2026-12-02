import type { ReactNode } from 'react';

import { Badge } from '@shared/ui/Badge';
import { Progress } from '@shared/ui/Progress';

import { SESSION_HEADER_CLASS } from '@views/learn/config/sessionLayout';
import { useSessionLayout } from '@views/learn/model/hooks/useSessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

interface StudySessionHeaderProps {
  children?: ReactNode;
}

export function StudySessionHeader({ children }: StudySessionHeaderProps) {
  const { currentIndex, totalCount, isNewCard, isFlipped, isLearning, progressPercent } = useStudySessionContext();
  const layout = useSessionLayout();
  const keyboardHint = isFlipped ? 'Space/Enter로 다음' : 'Space 또는 ⌘/Ctrl+Enter';

  return (
    <div className={SESSION_HEADER_CLASS[layout]}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-normal tabular-nums text-muted-foreground">
            {currentIndex + 1} / {totalCount}
          </span>
          {isNewCard && (
            <Badge variant="secondary" className="text-xs">
              NEW
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isLearning && <span className="text-xs text-muted-foreground/70">{keyboardHint}</span>}
          {children}
        </div>
      </div>
      <Progress value={progressPercent} className="h-1.5" />
    </div>
  );
}
