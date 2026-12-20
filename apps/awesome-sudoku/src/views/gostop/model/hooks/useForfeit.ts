'use client';

import { STORAGE_KEY } from '@views/gostop/config/storage';
import { closeHand, closingResultOf, forfeitLossOf, isHandInProgress } from '@views/gostop/lib/forfeit';
import { parseRecord } from '@views/gostop/lib/record';
import { readStored, writeStored } from '@views/gostop/lib/storage';
import { readWallet } from '@views/gostop/lib/walletStore';
import { useToggle } from '@views/gostop/model/hooks/useToggle';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';
import { useCallback, useMemo } from 'react';

export interface ForfeitControl {
  isForfeitOpen: boolean;
  forfeitLoss: number;
  requestNewGame: () => void;
  confirmForfeit: () => void;
  closeForfeit: () => void;
}

interface ForfeitInput {
  game: GameState;
  gameId: string | null;
  wallet: Wallet;
  deal: () => void;
}

export const useForfeit = ({ game, gameId, wallet, deal }: ForfeitInput): ForfeitControl => {
  const sheet = useToggle();
  const { close } = sheet;
  const isInProgress = isHandInProgress(game, gameId);

  const settleAndDeal = useCallback(() => {
    const result = closingResultOf(game, gameId);
    const hasHandToClose = result !== null && gameId !== null;
    if (hasHandToClose) {
      const stored = { wallet: readWallet(), record: parseRecord(readStored(STORAGE_KEY.RECORD)) };
      const closed = closeHand(stored, gameId, result, wallet.stake);
      if (closed.wallet !== stored.wallet) writeStored(STORAGE_KEY.WALLET, closed.wallet);
      if (closed.record !== stored.record) writeStored(STORAGE_KEY.RECORD, closed.record);
    }
    deal();
  }, [game, gameId, wallet.stake, deal]);

  const requestNewGame = useCallback(() => {
    if (isInProgress) {
      sheet.open();
      return;
    }
    settleAndDeal();
  }, [isInProgress, sheet, settleAndDeal]);

  const confirmForfeit = useCallback(() => {
    close();
    settleAndDeal();
  }, [close, settleAndDeal]);

  return useMemo(
    () => ({
      isForfeitOpen: sheet.isOpen,
      forfeitLoss: isInProgress ? forfeitLossOf(wallet, game, wallet.stake) : 0,
      requestNewGame,
      confirmForfeit,
      closeForfeit: close,
    }),
    [sheet.isOpen, isInProgress, wallet, game, requestNewGame, confirmForfeit, close],
  );
};
