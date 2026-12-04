'use client';

import { useCallback, useMemo } from 'react';

import {
  cardPositionSearch,
  parseCardPosition,
  type CardPosition,
  type CardPositionRules,
} from '@views/learn/lib/cardPosition';
import { useLocationSearch } from '@views/learn/model/hooks/useLocationSearch';

interface CardPositionControl {
  position: CardPosition;
  moveTo: (next: CardPosition) => void;
  replaceWith: (next: CardPosition) => void;
}

export function useCardPosition({ stepCount, hasLearn }: CardPositionRules): CardPositionControl {
  const { search, pushSearch, replaceSearch } = useLocationSearch();
  const position = useMemo(() => parseCardPosition(search, { stepCount, hasLearn }), [search, stepCount, hasLearn]);

  const moveTo = useCallback(
    (next: CardPosition) => pushSearch(cardPositionSearch(next, hasLearn)),
    [pushSearch, hasLearn],
  );
  const replaceWith = useCallback(
    (next: CardPosition) => replaceSearch(cardPositionSearch(next, hasLearn)),
    [replaceSearch, hasLearn],
  );

  return { position, moveTo, replaceWith };
}
