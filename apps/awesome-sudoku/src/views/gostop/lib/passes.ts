import { SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { STEP_KIND } from '@views/gostop/config/playback';
import { bombPassesFor } from '@views/gostop/lib/moves';
import type { GameState, Side } from '@views/gostop/model/types/gostop';
import type { PlaybackStep } from '@views/gostop/model/types/playback';

export interface PassView {
  passes: Record<Side, number>;
  spendingPass: Side | null;
}

const pendingPassSide = (game: GameState): Side | null => {
  const isPassPending = game.pending !== null && game.pending.lead.cards.length === 0;
  return isPassPending ? game.turn : null;
};

function settledPassSide(game: GameState): Side | null {
  const report = game.lastTurn;
  const isSettledPass = game.pending === null && report !== null && report.played.length === 0;
  return isSettledPass ? report.side : null;
}

function bombGainOnHold(game: GameState, step: PlaybackStep | null, side: Side): number {
  const report = game.lastTurn;
  const isMidTurn = step !== null && step.table !== game.table && game.pending === null;
  const isBombBy = report !== null && report.side === side && report.events.includes(TURN_EVENT.BOMB);
  const isHolding = isMidTurn && isBombBy;
  return isHolding ? bombPassesFor(report.played.length) : 0;
}

function spendingSide(game: GameState, step: PlaybackStep | null): Side | null {
  const isReveal = step !== null && step.kind === STEP_KIND.REVEAL;
  if (!isReveal) return null;
  const passSide = pendingPassSide(game) ?? settledPassSide(game);
  return passSide === step.side ? passSide : null;
}

const shownPasses = (game: GameState, step: PlaybackStep | null, side: Side): number => {
  const spentOnHold = pendingPassSide(game) === side ? 1 : 0;
  const gainedOnHold = bombGainOnHold(game, step, side);
  return Math.max(game.passes[side] - spentOnHold - gainedOnHold, 0);
};

export const passViewOf = (game: GameState, step: PlaybackStep | null): PassView => ({
  passes: {
    [SIDE.ME]: shownPasses(game, step, SIDE.ME),
    [SIDE.COMPUTER]: shownPasses(game, step, SIDE.COMPUTER),
  },
  spendingPass: spendingSide(game, step),
});
