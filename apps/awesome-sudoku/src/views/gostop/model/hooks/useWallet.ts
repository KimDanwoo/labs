'use client';

import { PHASE } from '@views/gostop/config/game';
import { STORAGE_KEY } from '@views/gostop/config/storage';
import { parseWallet, settleGame, withStake } from '@views/gostop/lib/money';
import { finishedGameOf, settlementOfView, walletView, type DailyBonus } from '@views/gostop/lib/moneyView';
import { writeStored } from '@views/gostop/lib/storage';
import { preparedTable } from '@views/gostop/lib/story';
import { readStory } from '@views/gostop/lib/storyStore';
import { readWallet } from '@views/gostop/lib/walletStore';
import { useDailyBonus } from '@views/gostop/model/hooks/useDailyBonus';
import { useStoredValue } from '@views/gostop/model/hooks/useStoredValue';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { Settlement, Wallet } from '@views/gostop/model/types/money';
import type { PreparedTable } from '@views/gostop/model/types/story';
import { useCallback, useEffect, useMemo } from 'react';

export interface WalletControl {
  wallet: Wallet;
  settlement: Settlement | null;
  settledGameId: string | null;
  bonus: DailyBonus | null;
  dismissBonus: () => void;
  prepareTable: () => PreparedTable;
  canSetStake: boolean;
  setStake: (stake: number) => void;
}

interface WalletTable {
  game: GameState;
  gameId: string | null;
  isSettled: boolean;
  stageStake: number | null;
  heldStake: number | null;
}

export const useWallet = ({ game, gameId, isSettled, stageStake, heldStake }: WalletTable): WalletControl => {
  const [stored, save] = useStoredValue(STORAGE_KEY.WALLET, parseWallet);
  const { bonus, claimBonus, dismissBonus } = useDailyBonus(save);
  const isBooked = game.phase === PHASE.OVER && stored.lastGameId === gameId;
  const isHolding = game.phase !== PHASE.READY && !isBooked;
  const openStake = stageStake ?? stored.stake;
  const stake = isHolding ? (heldStake ?? openStake) : openStake;
  const finished = useMemo(
    () => finishedGameOf(game.phase, game.result, gameId, isSettled),
    [game.phase, game.result, gameId, isSettled],
  );

  useEffect(() => {
    if (!finished) return;
    const fresh = readWallet();
    const next = settleGame(fresh, finished.gameId, finished.result, stake);
    if (next !== fresh) save(next);
  }, [finished, save, stake]);

  const prepareTable = useCallback(() => {
    claimBonus();
    const fresh = readWallet();
    const story = readStory();
    const prepared = preparedTable(story, fresh);
    if (prepared.wallet !== fresh) save(prepared.wallet);
    if (prepared.story !== story) writeStored(STORAGE_KEY.STORY, prepared.story);
    return prepared;
  }, [claimBonus, save]);

  const isStakeOpen = stageStake === null && isSettled && !isHolding;
  const setStake = useCallback(
    (next: number) => {
      if (!isStakeOpen) return;
      const fresh = readWallet();
      const changed = withStake(fresh, next);
      if (changed !== fresh) save(changed);
    },
    [isStakeOpen, save],
  );

  return useMemo(() => {
    const wallet = walletView(stored, finished, stake);
    return {
      wallet,
      settlement: settlementOfView(wallet, finished),
      settledGameId: finished?.gameId ?? null,
      bonus,
      dismissBonus,
      prepareTable,
      canSetStake: isStakeOpen,
      setStake,
    };
  }, [stored, finished, stake, bonus, dismissBonus, prepareTable, isStakeOpen, setStake]);
};
