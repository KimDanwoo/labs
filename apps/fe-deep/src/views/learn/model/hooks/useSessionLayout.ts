import { useAskAiContext } from '@features/ask-ai';

import { sessionLayout } from '@views/learn/lib/sessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function useSessionLayout() {
  const { isHavrutaStage } = useStudySessionContext();
  const { isOpen } = useAskAiContext();
  return sessionLayout(isHavrutaStage, isOpen);
}
