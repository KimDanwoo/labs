import type { RandomInt } from '@shared/lib/random';
import { GIVE_AWAY_PENALTY, GO_MAX_RIVAL_SCORE, GO_MIN_CARDS_LEFT, STEAL_VALUE } from '@views/gostop/config/ai';
import { GAME_ACTION, PHASE, SHAKE_HAND_COUNT, SIDE } from '@views/gostop/config/game';
import { bestCard, cardValue, isSameMonth, rivalOf } from '@views/gostop/lib/cards';
import { movesLeft } from '@views/gostop/lib/moves';
import { scoreOf } from '@views/gostop/lib/score';
import { bestPicks, leadOf, PASS_LEAD } from '@views/gostop/lib/turn';
import type { GameAction, GameState, Side, Table, TurnAction } from '@views/gostop/model/types/gostop';

const PAIR_CHOICE_COUNT = 2;
const STACKED_COUNT = 3;

const sumValues = (ids: readonly number[]): number => ids.reduce((sum, id) => sum + cardValue(id), 0);

function playValue(floor: readonly number[], hand: readonly number[], card: number): number {
  const same = floor.filter((id) => isSameMonth(id, card));
  if (same.length === 0) return -cardValue(card) * GIVE_AWAY_PENALTY;
  const held = hand.filter((id) => isSameMonth(id, card));
  const isBomb = held.length >= SHAKE_HAND_COUNT;
  if (isBomb) return sumValues([...held, ...same]) + STEAL_VALUE;
  if (same.length === PAIR_CHOICE_COUNT) return cardValue(card) + cardValue(bestCard(same));
  const stealBonus = same.length === STACKED_COUNT ? STEAL_VALUE : 0;
  return sumValues([card, ...same]) + stealBonus;
}

const topValue = (table: Table, side: Side): number =>
  Math.max(...table.hands[side].map((card) => playValue(table.floor, table.hands[side], card)));

export function shouldPass(state: GameState, side: Side): boolean {
  if (state.passes[side] === 0) return false;
  const isHandEmpty = state.table.hands[side].length === 0;
  return isHandEmpty || topValue(state.table, side) < 0;
}

export function chooseCard(table: Table, side: Side, random: RandomInt): number {
  const hand = table.hands[side];
  const options = hand.map((card) => ({ card, value: playValue(table.floor, hand, card) }));
  const top = topValue(table, side);
  const best = options.filter((option) => option.value === top);
  const picked = best[random(best.length)] ?? best[0];
  if (!picked) throw new Error('낼 패가 없어요');
  return picked.card;
}

export function shouldGo(state: GameState, side: Side): boolean {
  const hasCardsToPlay = movesLeft(state, side) >= GO_MIN_CARDS_LEFT;
  const isRivalFar = scoreOf(state.table.captured[rivalOf(side)]).total <= GO_MAX_RIVAL_SCORE;
  return hasCardsToPlay && isRivalFar;
}

export function turnAction(state: GameState, side: Side, random: RandomInt): TurnAction {
  if (shouldPass(state, side)) {
    return { type: GAME_ACTION.PASS, side, picks: bestPicks(state.table, PASS_LEAD.cards) };
  }
  const card = chooseCard(state.table, side, random);
  const lead = leadOf(state.table, side, card, state.shakes[side]);
  return { type: GAME_ACTION.PLAY, side, card, picks: bestPicks(state.table, lead.cards) };
}

export function computerAction(state: GameState, random: RandomInt): GameAction {
  const side = SIDE.COMPUTER;
  if (state.phase !== PHASE.DECIDE) return turnAction(state, side, random);
  if (shouldGo(state, side)) return { type: GAME_ACTION.GO, side };
  return { type: GAME_ACTION.STOP, side };
}
