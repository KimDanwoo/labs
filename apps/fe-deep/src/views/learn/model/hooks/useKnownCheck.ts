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

  return {
    isKnownChecked,
    toggleKnown,
    resetKnown,
    storedKnownState,
    cardKnownState: cardKnownState(storedKnownState, isKnownChecked, isKnownTouched),
  };
}
