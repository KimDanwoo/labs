'use client';

import type { RandomInt } from '@shared/lib/random';
import { GAME_ACTION } from '@views/gostop/config/game';
import { GAME_ID_BOUND, GAME_ID_PARTS, GAME_ID_RADIX } from '@views/gostop/config/playback';
import { shuffleDealableDeck } from '@views/gostop/lib/deck';
import { useScenes, type SceneControl } from '@views/gostop/model/hooks/useScenes';
import type { TableOpening } from '@views/gostop/model/hooks/useTable';
import type { GameAction } from '@views/gostop/model/types/gostop';
import type { SceneAfter } from '@views/gostop/model/types/scene';
import type { StoryState } from '@views/gostop/model/types/story';
import { useCallback, useMemo } from 'react';

export interface ActOpening extends Omit<TableOpening, 'carry'> {
  gameId: string;
}

export type Act = (action: GameAction, opening?: ActOpening) => void;

interface StoryDealInput {
  story: StoryState;
  random: RandomInt;
  act: Act;
  openTable: () => TableOpening;
  advanceStory: () => void;
}

export interface StoryDeal {
  scene: SceneControl;
  deal: () => void;
}

const createGameId = (random: RandomInt): string =>
  Array.from({ length: GAME_ID_PARTS }, () => random(GAME_ID_BOUND).toString(GAME_ID_RADIX)).join('-');

export const useStoryDeal = ({ story, random, act, openTable, advanceStory }: StoryDealInput): StoryDeal => {
  const dealNow = useCallback(() => {
    const { carry, ...opening } = openTable();
    act(
      { type: GAME_ACTION.DEAL, deck: shuffleDealableDeck(random), carry },
      { ...opening, gameId: createGameId(random) },
    );
  }, [act, openTable, random]);

  const openFreePlay = useCallback(() => {
    advanceStory();
    act({ type: GAME_ACTION.RESET });
  }, [act, advanceStory]);

  const completeScenes = useCallback(
    (after: SceneAfter) => {
      const finish: Record<SceneAfter, () => void> = {
        deal: dealNow,
        free: openFreePlay,
        none: () => undefined,
      };
      finish[after]();
    },
    [dealNow, openFreePlay],
  );

  const scene = useScenes(story, completeScenes);
  const { begin } = scene;
  const deal = useCallback(() => {
    if (!begin()) dealNow();
  }, [begin, dealNow]);

  return useMemo(() => ({ scene, deal }), [scene, deal]);
};
