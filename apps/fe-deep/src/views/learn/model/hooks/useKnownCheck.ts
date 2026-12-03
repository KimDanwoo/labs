import { recordReview } from '@entities/progress';
import { useCallback, useState } from 'react';

import { cardKnownState, isStoredKnown } from '@views/learn/lib/cardKnownState';
import { useCardKnownState } from '@views/learn/model/hooks/useCardKnownState';

interface KnownCheckOptions {
  questionId: string | undefined;
  isReady: boolean;
  startsUnchecked: boolean;
}

export function useKnownCheck({ questionId, isReady, startsUnchecked }: KnownCheckOptions) {
  const [checked, setChecked] = useState<boolean | null>(null);
  const [isKnownTouched, setIsKnownTouched] = useState(false);
  const storedKnownState = useCardKnownState(questionId, isReady);
  const isKnownChecked = checked ?? (!startsUnchecked && isStoredKnown(storedKnownState));

  const toggleKnown = useCallback(() => {
    setChecked(!isKnownChecked);
    setIsKnownTouched(true);
  }, [isKnownChecked]);

  const resetKnown = useCallback(() => {
    setChecked(false);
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
