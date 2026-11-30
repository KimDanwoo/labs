'use client';

import { openPeekMonth, peekBoardKey } from '@views/gostop/lib/stackPeek';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { useHeldValue } from '@views/gostop/model/hooks/useHeldValue';
import { usePeekDismiss } from '@views/gostop/model/hooks/usePeekDismiss';
import type { PeekedStack } from '@views/gostop/model/types/stackPeek';
import { useCallback, useId, useMemo, useState } from 'react';

export interface StackPeekControl {
  panelId: string;
  openMonth: number | null;
  shown: PeekedStack | null;
  toggle: (month: number, ids: readonly number[]) => void;
}

export const useStackPeek = (): StackPeekControl => {
  const { floor, myHand, rivalHandCount, choice } = useGostopContext();
  const panelId = useId();
  const [peeked, setPeeked] = useState<PeekedStack | null>(null);
  const boardKey = peekBoardKey({ floor, myHand, rivalHandCount });
  const openMonth = openPeekMonth(peeked, boardKey, choice !== null);
  const isOpen = openMonth !== null;
  const shown = useHeldValue(peeked, isOpen);

  const close = useCallback(() => setPeeked(null), []);
  const toggle = useCallback(
    (month: number, ids: readonly number[]) => {
      const isSame = openMonth === month;
      setPeeked(isSame ? null : { month, ids, boardKey });
    },
    [openMonth, boardKey],
  );

  usePeekDismiss(isOpen, close);

  return useMemo(() => ({ panelId, openMonth, shown, toggle }), [panelId, openMonth, shown, toggle]);
};
