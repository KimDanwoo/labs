'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

import type { ConceptViz } from '@entities/question';

import { VIZ_AUTOPLAY_MS } from '@features/learn-content/config/viz';
import { vizCaption, vizFrameCount } from '@features/learn-content/lib/vizFrames';
import { moveVizPosition, VIZ_START } from '@features/learn-content/lib/vizPosition';

export function useVizPlayer(viz: ConceptViz) {
  const [position, setPosition] = useState(VIZ_START);
  const [isPlaying, setIsPlaying] = useState(false);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const { index, previousIndex } = position;
  const frameCount = vizFrameCount(viz);
  const lastIndex = frameCount - 1;
  const isAutoPlaying = isPlaying && index < lastIndex;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = window.setInterval(
      () => setPosition((current) => moveVizPosition(current, current.index + 1, lastIndex)),
      VIZ_AUTOPLAY_MS,
    );
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, lastIndex]);

  const goTo = (next: number) => {
    setIsPlaying(false);
    setPosition((current) => moveVizPosition(current, next, lastIndex));
  };

  const togglePlay = () => {
    if (isAutoPlaying) {
      setIsPlaying(false);
      return;
    }
    if (index >= lastIndex) setPosition((current) => moveVizPosition(current, 0, lastIndex));
    setIsPlaying(true);
  };

  return {
    viz,
    index,
    previousIndex,
    frameCount,
    caption: vizCaption(viz, index),
    isFirst: index === 0,
    isLast: index === lastIndex,
    isAutoPlaying,
    shouldReduceMotion,
    goTo,
    goFirst: () => goTo(0),
    goPrev: () => goTo(index - 1),
    goNext: () => goTo(index + 1),
    togglePlay,
  };
}

export type VizPlayerModel = ReturnType<typeof useVizPlayer>;
