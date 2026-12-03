'use client';

import type { ReactNode } from 'react';

import { useLearnFlow } from '@views/learn/model/hooks/useLearnFlow';
import { LearnFlowContext } from '@views/learn/model/store/learnFlowContext';

interface LearnFlowRootProps {
  children: ReactNode;
}

export function LearnFlowRoot({ children }: LearnFlowRootProps) {
  const flow = useLearnFlow();
  return <LearnFlowContext.Provider value={flow}>{children}</LearnFlowContext.Provider>;
}
