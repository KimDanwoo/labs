import { getKnownState, getLocalProgress, KNOWN_STATE } from '@entities/progress';
import { useMemo } from 'react';

export function useCardRecord(questionId: string | undefined, isStudying: boolean) {
  const progressSnapshot = useMemo(() => (isStudying ? getLocalProgress() : {}), [isStudying]);
  const record = questionId ? progressSnapshot[questionId] : undefined;

  return {
    isNewCard: !record,
    isRecheckCard: getKnownState(record) === KNOWN_STATE.recheck,
  };
}
