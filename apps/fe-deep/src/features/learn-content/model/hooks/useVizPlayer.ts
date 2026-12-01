'use client';

import { useEffect, useState } from 'react';

import type { ConceptViz } from '@entities/question';

import { VIZ_AUTOPLAY_MS } from '@features/learn-content/config/viz';
import { vizCaption, vizFrameCount } from '@features/learn-content/lib/vizFrames';

export function useVizPlayer(viz: ConceptViz) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const frameCount = vizFrameCount(viz);
  const lastIndex = frameCount - 1;
  const isAutoPlaying = isPlaying && index < lastIndex;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = window.setInterval(() => setIndex((current) => Math.min(current + 1, lastIndex)), VIZ_AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, lastIndex]);

  const goTo = (next: number) => {
    setIsPlaying(false);
    setIndex(Math.max(0, Math.min(next, lastIndex)));
  };

  const togglePlay = () => {
    if (isAutoPlaying) {
      setIsPlaying(false);
      return;
    }
    if (index >= lastIndex) setIndex(0);
    setIsPlaying(true);
  };

  return {
    viz,
    index,
    frameCount,
    caption: vizCaption(viz, index),
    isFirst: index === 0,
    isLast: index === lastIndex,
    isAutoPlaying,
    goFirst: () => goTo(0),
    goPrev: () => goTo(index - 1),
    goNext: () => goTo(index + 1),
    togglePlay,
  };
}

export type VizPlayerModel = ReturnType<typeof useVizPlayer>;
