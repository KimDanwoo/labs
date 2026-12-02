import { getKnownState, getQuestionRecord, KNOWN_STATE, type KnownState } from '@entities/progress';
import { useMemo } from 'react';

export function useCardKnownState(questionId: string | undefined, isStudying: boolean): KnownState {
  return useMemo(() => {
    const hasCard = isStudying && questionId !== undefined;
    if (!hasCard) return KNOWN_STATE.unseen;
    return getKnownState(getQuestionRecord(questionId) ?? undefined);
  }, [questionId, isStudying]);
}
