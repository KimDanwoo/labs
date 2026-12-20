'use client';

import { PageContainer } from '@shared/ui/PageContainer';
import type { ReactNode } from 'react';

import { useLearnSetupSource } from '@views/learn/model/hooks/useLearnSetupSource';
import { useStudySetup } from '@views/learn/model/hooks/useStudySetup';
import { StudySetupContext } from '@views/learn/model/store/studySetupContext';

interface StudySetupRootProps {
  children: ReactNode;
}

export function StudySetupRoot({ children }: StudySetupRootProps) {
  const value = useStudySetup(useLearnSetupSource());

  return (
    <StudySetupContext.Provider value={value}>
      <PageContainer width="narrow" enter="fade">
        {children}
      </PageContainer>
    </StudySetupContext.Provider>
  );
}
