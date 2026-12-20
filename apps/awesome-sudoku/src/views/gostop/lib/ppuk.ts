import { CARDS_PER_MONTH } from '@views/gostop/config/cards';
import { SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { CHAIN_PPUK_POINTS, FIRST_PPUK_POINTS, THREE_PPUK_COUNT } from '@views/gostop/config/score';
import { monthOf } from '@views/gostop/lib/cards';
import type { PpukState, Side, TurnEvent, TurnReport } from '@views/gostop/model/types/gostop';

const NONE = { [SIDE.ME]: 0, [SIDE.COMPUTER]: 0 };
const STACK_SIZE = CARDS_PER_MONTH - 1;

export const NO_PPUK: PpukState = { counts: NONE, turns: NONE, bonus: NONE, stacks: {} };

const PPUK_POINTS: Partial<Record<TurnEvent, number>> = {
  [TURN_EVENT.FIRST_PPUK]: FIRST_PPUK_POINTS,
  [TURN_EVENT.CHAIN_PPUK]: CHAIN_PPUK_POINTS,
};

const countOfMonth = (ids: readonly number[], month: number): number =>
  ids.filter((id) => monthOf(id) === month).length;

export const ownCollectCount = (stacks: PpukState['stacks'], side: Side, taken: readonly number[]): number =>
  Object.entries(stacks).filter(
    ([month, owner]) => owner === side && countOfMonth(taken, Number(month)) === CARDS_PER_MONTH,
  ).length;

export function ppukEventsOf(ppuk: PpukState, side: Side, events: readonly TurnEvent[]): TurnEvent[] {
  if (!events.includes(TURN_EVENT.PPUK)) return [];
  const turn = ppuk.turns[side];
  const count = ppuk.counts[side];
  if (count + 1 === THREE_PPUK_COUNT) return [TURN_EVENT.THREE_PPUK];
  if (count !== turn) return [];
  return [turn === 0 ? TURN_EVENT.FIRST_PPUK : TURN_EVENT.CHAIN_PPUK];
}

function stacksAfter(ppuk: PpukState, side: Side, report: TurnReport, floor: readonly number[]): PpukState['stacks'] {
  const kept = Object.entries(ppuk.stacks).filter(([month]) => countOfMonth(floor, Number(month)) === STACK_SIZE);
  const [card] = report.played;
  const isNewStack = card !== undefined && report.events.includes(TURN_EVENT.PPUK);
  return Object.fromEntries(isNewStack ? [...kept, [monthOf(card), side]] : kept);
}

export function ppukAfter(ppuk: PpukState, side: Side, report: TurnReport, floor: readonly number[]): PpukState {
  const added = report.events.includes(TURN_EVENT.PPUK) ? 1 : 0;
  const points = report.events.reduce((sum, event) => sum + (PPUK_POINTS[event] ?? 0), 0);
  return {
    counts: { ...ppuk.counts, [side]: ppuk.counts[side] + added },
    turns: { ...ppuk.turns, [side]: ppuk.turns[side] + 1 },
    bonus: { ...ppuk.bonus, [side]: ppuk.bonus[side] + points },
    stacks: stacksAfter(ppuk, side, report, floor),
  };
}
