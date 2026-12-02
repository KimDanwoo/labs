'use client';

import { useAskAiContext } from '@features/ask-ai';
import { PageContainer } from '@shared/ui/PageContainer';
import type { ReactNode } from 'react';

import { SESSION_CONTAINER_CLASS } from '@views/learn/config/sessionLayout';
import { sessionLayout } from '@views/learn/lib/sessionLayout';
import type { CardStudySession } from '@views/learn/model/hooks/useCardStudySession';
import { StudySessionContext } from '@views/learn/model/store/studySessionContext';

interface StudySessionRootProps {
  session: CardStudySession;
  children: ReactNode;
}

export function StudySessionRoot({ session, children }: StudySessionRootProps) {
  const { isOpen } = useAskAiContext();
  const layout = sessionLayout(session.isHavrutaStage, isOpen);
  const isScreen = layout === 'screen';

  return (
    <StudySessionContext.Provider value={session}>
      <PageContainer
        width="narrow"
        data-one-screen={isScreen ? '' : undefined}
        className={SESSION_CONTAINER_CLASS[layout]}
      >
        {children}
      </PageContainer>
    </StudySessionContext.Provider>
  );
}
