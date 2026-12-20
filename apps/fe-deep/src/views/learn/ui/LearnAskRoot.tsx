'use client';

import type { ReactNode } from 'react';

import { AskAi } from '@features/ask-ai';

import { askAiMode } from '@views/learn/lib/askAiMode';
import type { CardStudySession } from '@views/learn/model/hooks/useCardStudySession';

interface LearnAskRootProps {
  session: CardStudySession;
  children: ReactNode;
}

export function LearnAskRoot({ session, children }: LearnAskRootProps) {
  const questionId = session.currentQuestion?.id ?? '';

  return (
    <AskAi.Root questionId={questionId} mode={askAiMode(session.learnStage, session.isFlipped)}>
      {children}
    </AskAi.Root>
  );
}
