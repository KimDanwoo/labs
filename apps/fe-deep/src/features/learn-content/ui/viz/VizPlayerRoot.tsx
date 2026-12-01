'use client';

import type { ReactNode } from 'react';

import type { ConceptViz } from '@entities/question';

import { useVizPlayer } from '@features/learn-content/model/hooks/useVizPlayer';
import { VizPlayerContext } from '@features/learn-content/model/store/vizPlayerContext';

interface VizPlayerRootProps {
  viz: ConceptViz;
  children: ReactNode;
}

export function VizPlayerRoot({ viz, children }: VizPlayerRootProps) {
  const player = useVizPlayer(viz);

  return (
    <VizPlayerContext.Provider value={player}>
      <figure className="overflow-hidden rounded-lg border border-border/60">{children}</figure>
    </VizPlayerContext.Provider>
  );
}
