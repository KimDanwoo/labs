'use client';

import type { StackPeekControl } from '@views/gostop/model/hooks/useStackPeek';
import { StackPeekContext } from '@views/gostop/model/store/stackPeekContext';
import { useContext } from 'react';

export function useStackPeekContext(): StackPeekControl {
  const peek = useContext(StackPeekContext);
  if (!peek) throw new Error('StackPeek.Root 안에서만 사용할 수 있어요');
  return peek;
}
