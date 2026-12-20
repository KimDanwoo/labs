'use client';

import { createContext } from 'react';

import type { AskAiModel } from '@features/ask-ai/model/hooks/useAskAi';

export const AskAiContext = createContext<AskAiModel | null>(null);
