import { sessionLayout } from '@views/learn/lib/sessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function useSessionLayout() {
  const { isHavrutaStage } = useStudySessionContext();
  return sessionLayout(isHavrutaStage);
}
