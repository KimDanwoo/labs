import type { ReactNode } from 'react';

import { useAskAiContext } from '@features/ask-ai';
import { Progress } from '@shared/ui/Progress';

import { SESSION_HEADER_CLASS } from '@views/learn/config/sessionLayout';
import { useSessionLayout } from '@views/learn/model/hooks/useSessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { KnownStateBadge } from '@views/learn/ui/KnownStateBadge';
import { StudySessionCounter } from '@views/learn/ui/session/StudySessionCounter';

interface StudySessionHeaderProps {
  children?: ReactNode;
}

export function StudySessionHeader({ children }: StudySessionHeaderProps) {
  const { cardKnownState, isFlipped, isLearning, progressPercent } = useStudySessionContext();
  const { isOpen: isAsking } = useAskAiContext();
  const shouldShowKeyHint = !isLearning && !isAsking;
  const layout = useSessionLayout();
  const keyboardHint = isFlipped ? 'Space/Enter로 다음' : 'Space 또는 ⌘/Ctrl+Enter';

  return (
    <div className={SESSION_HEADER_CLASS[layout]}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <StudySessionCounter />
          <KnownStateBadge state={cardKnownState} />
        </div>
        <div className="flex items-center gap-2">
          {shouldShowKeyHint && <span className="text-xs text-muted-foreground/70">{keyboardHint}</span>}
          {children}
        </div>
      </div>
      <Progress value={progressPercent} className="h-1.5" />
    </div>
  );
}
