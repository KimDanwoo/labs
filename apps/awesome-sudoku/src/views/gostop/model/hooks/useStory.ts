'use client';

import { PHASE } from '@views/gostop/config/game';
import { STORAGE_KEY } from '@views/gostop/config/storage';
import { parseStory, stageOf, withFreeRival } from '@views/gostop/lib/story';
import { readStory } from '@views/gostop/lib/storyStore';
import { useStoredValue } from '@views/gostop/model/hooks/useStoredValue';
import type { Phase } from '@views/gostop/model/types/gostop';
import type { RivalId, StoryState } from '@views/gostop/model/types/story';
import { useCallback, useMemo, useState } from 'react';

export interface StoryControl {
  story: StoryState;
  fixedStake: number | null;
  canPickRival: boolean;
  holdStake: (stake: number) => void;
  pickRival: (rival: RivalId) => void;
}

const OPEN_PHASES: ReadonlySet<string> = new Set([PHASE.READY, PHASE.OVER]);

export const useStory = (phase: Phase, isSettled: boolean): StoryControl => {
  const [story, save] = useStoredValue(STORAGE_KEY.STORY, parseStory);
  const [heldStake, setHeldStake] = useState<number | null>(null);
  const stageStake = stageOf(story)?.stake ?? null;
  const isDealt = phase !== PHASE.READY;
  const canPickRival = story.isFinished && isSettled && OPEN_PHASES.has(phase);

  const pickRival = useCallback(
    (rival: RivalId) => {
      if (!canPickRival) return;
      const fresh = readStory();
      const next = withFreeRival(fresh, rival);
      if (next !== fresh) save(next);
    },
    [canPickRival, save],
  );

  return useMemo(
    () => ({
      story,
      fixedStake: isDealt ? heldStake : stageStake,
      canPickRival,
      holdStake: setHeldStake,
      pickRival,
    }),
    [story, isDealt, heldStake, stageStake, canPickRival, pickRival],
  );
};
