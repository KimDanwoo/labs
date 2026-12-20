'use client';

import { useContext } from 'react';

import type { AskAiModel } from '@features/ask-ai/model/hooks/useAskAi';
import { AskAiContext } from '@features/ask-ai/model/store/askAiContext';

export function useAskAiContext(): AskAiModel {
  const askAi = useContext(AskAiContext);
  if (!askAi) throw new Error('AskAi.Root 안에서만 사용할 수 있습니다');
  return askAi;
}
