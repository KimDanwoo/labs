import { PHASE, SIDE } from '@views/gostop/config/game';
import { WIN_SCORE } from '@views/gostop/config/score';
import { settleGame, settlementOf } from '@views/gostop/lib/money';
import { recordGame } from '@views/gostop/lib/record';
import type { GameResult, GameState } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';
import type { GameRecord } from '@views/gostop/model/types/record';

export interface ClosedHand {
  wallet: Wallet;
  record: GameRecord;
}

export const isHandInProgress = (game: GameState, gameId: string | null): boolean => {
  const isOpenPhase = game.phase === PHASE.READY || game.phase === PHASE.OVER;
  return gameId !== null && !isOpenPhase;
};

export const forfeitResultOf = (carry: number): GameResult => ({
  winner: SIDE.COMPUTER,
  base: WIN_SCORE,
  goCount: 0,
  baks: [],
  shakes: 0,
  points: WIN_SCORE * carry,
  carry,
  bonus: { [SIDE.ME]: 0, [SIDE.COMPUTER]: 0 },
  special: null,
});

export function closingResultOf(game: GameState, gameId: string | null): GameResult | null {
  if (gameId === null) return null;
  if (game.phase === PHASE.READY) return null;
  if (game.phase === PHASE.OVER) return game.result;
  return forfeitResultOf(game.carry);
}

export const forfeitLossOf = (wallet: Wallet, game: GameState, stake: number): number =>
  settlementOf(wallet, forfeitResultOf(game.carry), stake).amount;

export function closeHand(stored: ClosedHand, gameId: string, result: GameResult, stake: number): ClosedHand {
  return {
    wallet: settleGame(stored.wallet, gameId, result, stake),
    record: recordGame(stored.record, gameId, result),
  };
}
