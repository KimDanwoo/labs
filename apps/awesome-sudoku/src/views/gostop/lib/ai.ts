import type { RandomInt } from '@shared/lib/random';
import { AI_PROFILE, DEFAULT_LEVEL, GIVE_AWAY_PENALTY, PERCENT, STEAL_VALUE } from '@views/gostop/config/ai';
import { CARDS_PER_MONTH } from '@views/gostop/config/cards';
import { GAME_ACTION, SHAKE_HAND_COUNT } from '@views/gostop/config/game';
import { captureBonus, discardRisk, isCloseToSet } from '@views/gostop/lib/aiRead';
import { bestCard, cardValue, isBonus, isSameMonth, rivalOf } from '@views/gostop/lib/cards';
import { movesLeft } from '@views/gostop/lib/moves';
import { scoreOf } from '@views/gostop/lib/score';
import { bestPicks, leadOf, PASS_LEAD } from '@views/gostop/lib/turn';
import type { AiProfile, Level } from '@views/gostop/model/types/ai';
import type { GameState, Side, Table, TurnAction } from '@views/gostop/model/types/gostop';

const PAIR_CHOICE_COUNT = 2;
const STACKED_COUNT = 3;

const sumValues = (ids: readonly number[]): number => ids.reduce((sum, id) => sum + cardValue(id), 0);

function takenBy(floor: readonly number[], hand: readonly number[], card: number): number[] {
  const same = floor.filter((id) => isSameMonth(id, card));
  const held = hand.filter((id) => isSameMonth(id, card));
  const isBomb = held.length >= SHAKE_HAND_COUNT && held.length + same.length === CARDS_PER_MONTH;
  if (isBomb) return [...held, ...same];
  if (same.length === 0) return [];
  if (same.length === PAIR_CHOICE_COUNT) return [card, bestCard(same)];
  return [card, ...same];
}

function captureValue(taken: readonly number[], table: Table, side: Side, profile: AiProfile): number {
  const hasSteal = taken.length > STACKED_COUNT;
  const base = sumValues(taken) + (hasSteal ? STEAL_VALUE : 0);
  return profile.readsTable ? base + captureBonus(taken, table, side) : base;
}

function playValue(table: Table, side: Side, card: number, profile: AiProfile): number {
  const taken = takenBy(table.floor, table.hands[side], card);
  if (taken.length > 0) return captureValue(taken, table, side, profile);
  const baseCost = cardValue(card) * GIVE_AWAY_PENALTY;
  return profile.readsTable ? -discardRisk(card, table, side, baseCost) : -baseCost;
}

const topValue = (table: Table, side: Side, profile: AiProfile): number =>
  Math.max(...table.hands[side].map((card) => playValue(table, side, card, profile)));

export function shouldPass(state: GameState, side: Side, level: Level = DEFAULT_LEVEL): boolean {
  if (state.passes[side] === 0) return false;
  const isHandEmpty = state.table.hands[side].length === 0;
  return isHandEmpty || topValue(state.table, side, AI_PROFILE[level]) < 0;
}

function pickAmong(cards: readonly number[], random: RandomInt): number {
  const picked = cards[random(cards.length)] ?? cards[0];
  if (picked === undefined) throw new Error('낼 패가 없어요');
  return picked;
}

const isBlunder = (profile: AiProfile, random: RandomInt): boolean =>
  profile.blunderPercent > 0 && random(PERCENT) < profile.blunderPercent;

export function chooseCard(table: Table, side: Side, random: RandomInt, level: Level = DEFAULT_LEVEL): number {
  const profile = AI_PROFILE[level];
  const hand = table.hands[side];
  if (isBlunder(profile, random)) return pickAmong(hand, random);
  const top = topValue(table, side, profile);
  return pickAmong(
    hand.filter((card) => playValue(table, side, card, profile) === top),
    random,
  );
}

export function shouldGo(state: GameState, side: Side, level: Level = DEFAULT_LEVEL): boolean {
  const profile = AI_PROFILE[level];
  const rivalCaptured = state.table.captured[rivalOf(side)];
  const hasCardsToPlay = movesLeft(state, side) >= profile.goMinMoves;
  const isRivalFar = scoreOf(rivalCaptured).total <= profile.goMaxRivalScore;
  const isRivalClose = profile.readsTable && isCloseToSet(rivalCaptured);
  return hasCardsToPlay && isRivalFar && !isRivalClose;
}

export function turnAction(state: GameState, side: Side, random: RandomInt, level: Level = DEFAULT_LEVEL): TurnAction {
  const bonus = state.table.hands[side].find(isBonus);
  if (bonus !== undefined) return { type: GAME_ACTION.PLAY, side, card: bonus, picks: [] };
  if (shouldPass(state, side, level)) {
    return { type: GAME_ACTION.PASS, side, picks: bestPicks(state.table, PASS_LEAD.cards) };
  }
  const card = chooseCard(state.table, side, random, level);
  const lead = leadOf(state.table, side, card, state.shakes[side]);
  return { type: GAME_ACTION.PLAY, side, card, picks: bestPicks(state.table, lead.cards) };
}
