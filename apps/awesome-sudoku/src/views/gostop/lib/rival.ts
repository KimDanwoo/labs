import { DOUBLING_EVENTS, PHASE, SIDE, TURN_EVENT, WIN_KIND } from '@views/gostop/config/game';
import { STEP_KIND } from '@views/gostop/config/playback';
import { REACTION, REACTION_MOOD } from '@views/gostop/config/rival';
import { RIVAL_LINES } from '@views/gostop/config/rivalLines';
import { isRewardedPpuk } from '@views/gostop/lib/eventView';
import { scoreOf } from '@views/gostop/lib/score';
import type { GameResult, GameState, Side, TurnReport } from '@views/gostop/model/types/gostop';
import type { PlaybackStep } from '@views/gostop/model/types/playback';
import type { Reaction, RivalReaction } from '@views/gostop/model/types/rival';
import type { RivalId } from '@views/gostop/model/types/story';

const RESULT_REACTION: Record<string, Reaction> = {
  [SIDE.COMPUTER]: REACTION.RIVAL_WON,
  [SIDE.ME]: REACTION.RIVAL_LOST,
};

const CHONGTONG_REACTION: Record<Side, Reaction> = {
  [SIDE.COMPUTER]: REACTION.RIVAL_CHONGTONG,
  [SIDE.ME]: REACTION.MY_CHONGTONG,
};

function resultReaction(result: GameResult | null): Reaction {
  const winner = result?.winner ?? null;
  const isChongtong = result?.special === WIN_KIND.CHONGTONG;
  if (winner === null) return REACTION.DRAW;
  return isChongtong ? CHONGTONG_REACTION[winner] : (RESULT_REACTION[winner] ?? REACTION.DRAW);
}

function isBlunder(turn: TurnReport | null): boolean {
  if (turn === null) return false;
  const isPpuk = turn.events.includes(TURN_EVENT.PPUK);
  return isPpuk && !isRewardedPpuk(turn.events);
}

const hasDoubled = (turn: TurnReport | null): boolean =>
  turn !== null && turn.events.some((event) => DOUBLING_EVENTS.has(event));

const doubleReaction = (isRival: boolean): Reaction => (isRival ? REACTION.RIVAL_DOUBLE : REACTION.MY_DOUBLE);

function eventReaction(isRival: boolean, turn: TurnReport | null): Reaction {
  if (isBlunder(turn)) return isRival ? REACTION.RIVAL_BLUNDER : REACTION.MY_BLUNDER;
  if (hasDoubled(turn)) return doubleReaction(isRival);
  const hasRobbed = !isRival && turn !== null && turn.stolen.length > 0;
  if (hasRobbed) return REACTION.ROBBED;
  return isRival ? REACTION.RIVAL_EVENT : REACTION.MY_EVENT;
}

function bonusReaction(isRival: boolean, turn: TurnReport | null): Reaction {
  if (isRival) return REACTION.RIVAL_BONUS;
  const hasRobbed = turn !== null && turn.stolen.length > 0;
  return hasRobbed ? REACTION.ROBBED : REACTION.MY_BONUS;
}

function stepReaction(step: PlaybackStep, game: GameState): Reaction {
  if (!step.cutIn) return REACTION.QUIET;
  const isChongtongEnd = step.kind === STEP_KIND.RESULT && game.result?.special === WIN_KIND.CHONGTONG;
  if (isChongtongEnd) return resultReaction(game.result);
  const isRival = step.cutIn.tone === 'rival';
  if (step.kind === STEP_KIND.PLAY) return doubleReaction(isRival);
  if (step.kind === STEP_KIND.BONUS) return bonusReaction(isRival, game.lastTurn);
  if (step.kind !== STEP_KIND.CALL) return eventReaction(isRival, game.lastTurn);
  if (game.phase === PHASE.OVER) return REACTION.QUIET;
  return isRival ? REACTION.RIVAL_GO : REACTION.MY_GO;
}

function isWaitingAfterGo(game: GameState, side: Side): boolean {
  const hasGone = game.goCount[side] > 0;
  const isSameScore = scoreOf(game.table.captured[side]).total === game.goScore[side];
  return hasGone && isSameScore;
}

function turnReaction(game: GameState): Reaction {
  const { lastTurn } = game;
  if (!lastTurn) return REACTION.QUIET;
  const isQuiet = lastTurn.events.length === 0 || isWaitingAfterGo(game, lastTurn.side);
  if (isQuiet) return REACTION.QUIET;
  return eventReaction(lastTurn.side === SIDE.COMPUTER, lastTurn);
}

function settledReaction(game: GameState): Reaction {
  if (game.phase === PHASE.OVER) return resultReaction(game.result);
  const isMyDecision = game.phase === PHASE.DECIDE && game.turn === SIDE.ME;
  if (isMyDecision) return REACTION.MY_DECIDING;
  const isWaiting = game.phase === PHASE.READY || game.phase === PHASE.CHOOSE;
  return isWaiting ? REACTION.QUIET : turnReaction(game);
}

const turnCount = (game: GameState): number => game.table.captured.me.length + game.table.captured.computer.length;

export function rivalLineOf(rival: RivalId, reaction: Reaction, seed: number): string | null {
  if (reaction === REACTION.QUIET) return null;
  const lines = RIVAL_LINES[rival][reaction];
  return lines[seed % lines.length] ?? null;
}

export function rivalReaction(game: GameState, step: PlaybackStep | null, rival: RivalId): RivalReaction {
  const reaction = step ? stepReaction(step, game) : settledReaction(game);
  return { reaction, mood: REACTION_MOOD[reaction], line: rivalLineOf(rival, reaction, turnCount(game)) };
}
