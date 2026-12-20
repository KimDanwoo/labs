'use client';

import type { ReactNode } from 'react';

import { useAskAiContext } from '@features/ask-ai';

import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

interface StudySessionStudyProps {
  children: ReactNode;
}

export function StudySessionStudy({ children }: StudySessionStudyProps) {
  const { isOpen } = useAskAiContext();
  const { isReady } = useStudySessionContext();
  const isHidden = isOpen || !isReady;

  if (isHidden) return null;
  return children;
}
