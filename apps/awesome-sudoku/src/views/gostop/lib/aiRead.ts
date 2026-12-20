import { SET_THREAT_COUNT, SET_WEIGHT } from '@views/gostop/config/ai';
import { CARD_KIND, CARDS_PER_MONTH, RIBBON } from '@views/gostop/config/cards';
import { cardOf, isSameMonth, rivalOf } from '@views/gostop/lib/cards';
import type { HwatuCard, Side, Table } from '@views/gostop/model/types/gostop';

type SetRule = (card: HwatuCard) => boolean;

const SCORING_SETS: readonly SetRule[] = [
  (card) => card.isGodori,
  (card) => card.ribbon === RIBBON.HONG,
  (card) => card.ribbon === RIBBON.CHEONG,
  (card) => card.ribbon === RIBBON.CHO,
  (card) => card.kind === CARD_KIND.GWANG,
];

const ownedIn = (rule: SetRule, captured: readonly number[]): number =>
  captured.filter((id) => rule(cardOf(id))).length;

function setWeight(id: number, captured: readonly number[]): number {
  const card = cardOf(id);
  return SCORING_SETS.filter((rule) => rule(card)).reduce(
    (sum, rule) => sum + SET_WEIGHT * (ownedIn(rule, captured) + 1),
    0,
  );
}

export function captureBonus(taken: readonly number[], table: Table, side: Side): number {
  const mine = table.captured[side];
  const rivals = table.captured[rivalOf(side)];
  return taken.reduce((sum, id) => sum + setWeight(id, mine) + setWeight(id, rivals), 0);
}

function unseenShare(card: number, table: Table, side: Side): number {
  const visible = [...table.hands[side], ...table.floor, ...Object.values(table.captured).flat()];
  const others = CARDS_PER_MONTH - 1;
  const seen = visible.filter((id) => id !== card && isSameMonth(id, card)).length;
  return (others - seen) / others;
}

export function discardRisk(card: number, table: Table, side: Side, baseCost: number): number {
  const rivalGain = setWeight(card, table.captured[rivalOf(side)]);
  return (baseCost + rivalGain) * unseenShare(card, table, side);
}

export const isCloseToSet = (captured: readonly number[]): boolean =>
  SCORING_SETS.some((rule) => ownedIn(rule, captured) === SET_THREAT_COUNT);
