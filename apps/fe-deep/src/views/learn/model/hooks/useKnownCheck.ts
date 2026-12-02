import { recordReview } from '@entities/progress';
import { useCallback, useState } from 'react';

import { cardKnownState } from '@views/learn/lib/cardKnownState';
import { useCardKnownState } from '@views/learn/model/hooks/useCardKnownState';

export function useKnownCheck(questionId: string | undefined, isStudying: boolean) {
  const [isKnownChecked, setIsKnownChecked] = useState(false);
  const [isKnownTouched, setIsKnownTouched] = useState(false);
  const storedKnownState = useCardKnownState(questionId, isStudying);

  const toggleKnown = useCallback(() => {
    setIsKnownChecked((checked) => !checked);
    setIsKnownTouched(true);
  }, []);

  const resetKnown = useCallback((isKnown: boolean) => {
    setIsKnownChecked(isKnown);
    setIsKnownTouched(false);
  }, []);

  const saveCheck = useCallback(() => {
    if (questionId === undefined) return;
    recordReview(questionId, isKnownChecked);
  }, [questionId, isKnownChecked]);

  const saveTouchedCheck = useCallback(() => {
    const hasTouchedCard = questionId !== undefined && isKnownTouched;
    if (!hasTouchedCard) return;
    recordReview(questionId, isKnownChecked);
  }, [questionId, isKnownTouched, isKnownChecked]);

  return {
    isKnownChecked,
    saveCheck,
    saveTouchedCheck,
    toggleKnown,
    resetKnown,
    storedKnownState,
    cardKnownState: cardKnownState(storedKnownState, isKnownChecked, isKnownTouched),
  };
}
