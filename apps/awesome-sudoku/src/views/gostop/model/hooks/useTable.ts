'use client';

import { stageClearOf, tableSetupOf } from '@views/gostop/lib/story';
import { useStory } from '@views/gostop/model/hooks/useStory';
import { useWallet, type WalletControl } from '@views/gostop/model/hooks/useWallet';
import type { Level } from '@views/gostop/model/types/ai';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { RivalId, StageClear, StoryState, TableSetup } from '@views/gostop/model/types/story';
import { useCallback, useEffect, useMemo } from 'react';

export interface TableControl extends Omit<WalletControl, 'prepareTable'> {
  story: StoryState;
  setup: TableSetup;
  stageClear: StageClear | null;
  canPickRival: boolean;
  pickRival: (rival: RivalId) => void;
  openTable: () => void;
}

interface TableInput {
  game: GameState;
  gameId: string | null;
  isSettled: boolean;
  freeLevel: Level;
}

export const useTable = ({ game, gameId, isSettled, freeLevel }: TableInput): TableControl => {
  const { story, fixedStake, canPickRival, holdStake, pickRival } = useStory(game.phase, isSettled);
  const { prepareTable, ...walletControl } = useWallet({ game, gameId, isSettled, fixedStake });
  const { wallet } = walletControl;

  useEffect(() => {
    prepareTable();
  }, [prepareTable]);

  const openTable = useCallback(() => {
    const prepared = prepareTable();
    holdStake(tableSetupOf(prepared.story, prepared.wallet, freeLevel).stake);
  }, [prepareTable, holdStake, freeLevel]);

  return useMemo(
    () => ({
      ...walletControl,
      story,
      setup: tableSetupOf(story, wallet, freeLevel),
      stageClear: isSettled ? stageClearOf(story, wallet) : null,
      canPickRival,
      pickRival,
      openTable,
    }),
    [walletControl, story, wallet, freeLevel, isSettled, canPickRival, pickRival, openTable],
  );
};
