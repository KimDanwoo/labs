'use client';

import { focusHandStart, shouldFocusHand } from '@views/gostop/lib/focus';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { useEffect, useRef, type RefObject } from 'react';

export const useHandFocus = (): RefObject<HTMLUListElement | null> => {
  const { isHandFocusPending, step, choice, isDeciding, result, myHand, passes, settleHandFocus } = useGostopContext();
  const listRef = useRef<HTMLUListElement>(null);
  const isGameOver = result !== null;
  const isSettled = step === null && choice === null && !isDeciding && !isGameOver;
  const isReady = shouldFocusHand(isHandFocusPending, isSettled, myHand.length + passes.me);
  const isStale = isHandFocusPending && isGameOver;

  useEffect(() => {
    if (!isStale) return;
    settleHandFocus();
  }, [isStale, settleHandFocus]);

  useEffect(() => {
    if (!isReady) return;
    focusHandStart(listRef.current);
    settleHandFocus();
  }, [isReady, settleHandFocus]);

  return listRef;
};
