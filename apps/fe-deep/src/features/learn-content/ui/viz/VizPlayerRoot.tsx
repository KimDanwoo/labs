'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

import type { ConceptViz } from '@entities/question';

import { VIZ_KEY_HINT } from '@features/learn-content/config/viz';
import { useVizKeys } from '@features/learn-content/model/hooks/useVizKeys';
import { useVizPlayer } from '@features/learn-content/model/hooks/useVizPlayer';
import { VizPlayerContext } from '@features/learn-content/model/store/vizPlayerContext';

interface VizPlayerRootProps {
  viz: ConceptViz;
  children: ReactNode;
}

export function VizPlayerRoot({ viz, children }: VizPlayerRootProps) {
  const player = useVizPlayer(viz);
  const handleKeyDown = useVizKeys(player);

  return (
    <VizPlayerContext.Provider value={player}>
      <MotionConfig reducedMotion="user">
        <figure
          tabIndex={0}
          aria-label={VIZ_KEY_HINT.label}
          aria-keyshortcuts={VIZ_KEY_HINT.shortcuts}
          onKeyDown={handleKeyDown}
          className="overflow-hidden rounded-lg border border-border/60 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {children}
        </figure>
      </MotionConfig>
    </VizPlayerContext.Provider>
  );
}
