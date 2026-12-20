'use client';

import type { NonogramGame } from '@views/nonogram/model/hooks/useNonogramGame';
import { NonogramContext } from '@views/nonogram/model/store/nonogramContext';
import { useContext } from 'react';

export function useNonogramContext(): NonogramGame {
  const game = useContext(NonogramContext);
  if (!game) throw new Error('NonogramGame.Root 안에서만 사용할 수 있어요');
  return game;
}
