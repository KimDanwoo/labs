'use client';

import { useContext } from 'react';

import type { LearnFlow } from '@views/learn/model/hooks/useLearnFlow';
import { LearnFlowContext } from '@views/learn/model/store/learnFlowContext';

export function useLearnFlowContext(): LearnFlow {
  const flow = useContext(LearnFlowContext);
  if (!flow) throw new Error('LearnFlowRoot 안에서만 사용할 수 있습니다');
  return flow;
}
