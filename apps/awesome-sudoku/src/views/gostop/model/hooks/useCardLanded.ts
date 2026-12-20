'use client';

import { useEffect, useState, type RefObject } from 'react';

const settle = (animation: Animation) => animation.finished.catch(() => animation);

const cardIn = (scope: HTMLElement | null, cardId: number | undefined): Element | null =>
  scope?.parentElement?.querySelector(`[data-card="${cardId}"]`) ?? null;

export function useCardLanded(scopeRef: RefObject<HTMLElement | null>, cardId: number | undefined): boolean {
  const [landedId, setLandedId] = useState<number | undefined>(undefined);

  useEffect(() => {
    let isCurrent = true;
    const animations = cardIn(scopeRef.current, cardId)?.getAnimations() ?? [];
    void Promise.all(animations.map(settle)).then(() => {
      if (isCurrent) setLandedId(cardId);
    });
    return () => {
      isCurrent = false;
    };
  }, [scopeRef, cardId]);

  return landedId === cardId;
}
