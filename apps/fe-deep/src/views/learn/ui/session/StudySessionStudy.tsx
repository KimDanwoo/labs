'use client';

import type { ReactNode } from 'react';

import { useAskAiContext } from '@features/ask-ai';

interface StudySessionStudyProps {
  children: ReactNode;
}

export function StudySessionStudy({ children }: StudySessionStudyProps) {
  const { isOpen } = useAskAiContext();

  if (isOpen) return null;
  return children;
}
