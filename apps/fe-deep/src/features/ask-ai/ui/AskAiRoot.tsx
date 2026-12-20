'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

import { useAskAi } from '@features/ask-ai/model/hooks/useAskAi';
import { AskAiContext } from '@features/ask-ai/model/store/askAiContext';
import type { AskAiMode } from '@features/ask-ai/model/types/askAi';

interface AskAiRootProps {
  questionId: string;
  mode: AskAiMode;
  children: ReactNode;
}

export function AskAiRoot({ questionId, mode, children }: AskAiRootProps) {
  const askAi = useAskAi(questionId, mode);

  return (
    <AskAiContext.Provider value={askAi}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </AskAiContext.Provider>
  );
}
