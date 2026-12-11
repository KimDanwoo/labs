'use client';

import { rivalCopy as rivalCopyOf } from '@views/gostop/lib/rivalCopy';
import { stageClearOf, tableSetupOf } from '@views/gostop/lib/story';
import { introLine, isFreshStage } from '@views/gostop/lib/storyView';
import { useStory } from '@views/gostop/model/hooks/useStory';
import { useWallet, type WalletControl } from '@views/gostop/model/hooks/useWallet';
import type { Level } from '@views/gostop/model/types/ai';
import type { RivalCopy } from '@views/gostop/model/types/copy';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { RivalId, StageClear, StoryState, TableSetup } from '@views/gostop/model/types/story';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface RivalEntrance {
  rival: RivalId;
  count: number;
}

export interface TableOpening {
  rival: RivalId;
  intro: string;
  carry: number;
}

export interface TableControl extends Omit<WalletControl, 'prepareTable'> {
  story: StoryState;
  setup: TableSetup;
  rivalCopy: RivalCopy;
  stageClear: StageClear | null;
  entrance: RivalEntrance | null;
  canPickRival: boolean;
  pickRival: (rival: RivalId) => void;
  openTable: () => TableOpening;
  advanceStory: () => void;
  heldStake: number | null;
  holdStake: (stake: number) => void;
}

interface TableInput {
  game: GameState;
  gameId: string | null;
  isSettled: boolean;
  freeLevel: Level;
}

const nextEntrance =
  (rival: RivalId) =>
  (prev: RivalEntrance | null): RivalEntrance => ({
    rival,
    count: (prev?.count ?? 0) + 1,
  });

export const useTable = ({ game, gameId, isSettled, freeLevel }: TableInput): TableControl => {
  const { story, stageStake, heldStake, canPickRival, holdStake, pickRival } = useStory(game.phase, isSettled);
  const { prepareTable, ...walletControl } = useWallet({ game, gameId, isSettled, stageStake, heldStake });
  const { wallet } = walletControl;
  const [entrance, setEntrance] = useState<RivalEntrance | null>(null);
  const introduced = useRef(new Set<RivalId>());

  useEffect(() => {
    prepareTable();
  }, [prepareTable]);

  const openTable = useCallback((): TableOpening => {
    const prepared = prepareTable();
    const opened = tableSetupOf(prepared.story, prepared.wallet, freeLevel);
    holdStake(opened.stake);
    const isEntrance = isFreshStage(prepared) && !introduced.current.has(opened.rival);
    const { carry } = prepared.wallet;
    if (!isEntrance) return { rival: opened.rival, intro: '', carry };
    introduced.current.add(opened.rival);
    setEntrance(nextEntrance(opened.rival));
    return { rival: opened.rival, intro: introLine(opened), carry };
  }, [prepareTable, holdStake, freeLevel]);

  const advanceStory = useCallback(() => {
    prepareTable();
  }, [prepareTable]);

  const setup = useMemo(() => tableSetupOf(story, wallet, freeLevel), [story, wallet, freeLevel]);
  const rivalCopy = useMemo(() => rivalCopyOf(setup.rival), [setup.rival]);

  return useMemo(
    () => ({
      ...walletControl,
      story,
      setup,
      rivalCopy,
      stageClear: isSettled ? stageClearOf(story, wallet) : null,
      entrance,
      canPickRival,
      pickRival,
      openTable,
      advanceStory,
      heldStake,
      holdStake,
    }),
    [
      walletControl,
      story,
      setup,
      rivalCopy,
      wallet,
      isSettled,
      entrance,
      canPickRival,
      pickRival,
      openTable,
      advanceStory,
      heldStake,
      holdStake,
    ],
  );
};
