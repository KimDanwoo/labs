'use client';

import { useMemo } from 'react';

import type { BoardViz } from '@entities/question';

import { placeBoardItems, placedIds } from '@features/learn-content/lib/vizItems';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';

export function useBoardPlacement(viz: BoardViz) {
  const { index, previousIndex } = useVizPlayerContext();
  const placed = useMemo(() => placeBoardItems(viz), [viz]);
  const current = placed[index] ?? {};
  const previous = previousIndex === null ? undefined : placed[previousIndex];

  return { current, previous, shownIds: placedIds(Object.values(current)) };
}
