'use client';

import { useContext } from 'react';

import type { VizPlayerModel } from '@features/learn-content/model/hooks/useVizPlayer';
import { VizPlayerContext } from '@features/learn-content/model/store/vizPlayerContext';

export function useVizPlayerContext(): VizPlayerModel {
  const player = useContext(VizPlayerContext);
  if (!player) throw new Error('VizPlayer.Root 안에서만 사용할 수 있습니다');
  return player;
}
