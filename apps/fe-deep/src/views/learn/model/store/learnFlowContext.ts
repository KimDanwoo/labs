'use client';

import { createContext } from 'react';

import type { LearnFlow } from '@views/learn/model/hooks/useLearnFlow';

export const LearnFlowContext = createContext<LearnFlow | null>(null);
