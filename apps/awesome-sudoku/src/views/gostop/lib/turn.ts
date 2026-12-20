import { CARD_KIND, CARDS_PER_MONTH, GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { CHOICE_SOURCE, SHAKE_HAND_COUNT, STEALING_EVENTS, TURN_EVENT } from '@views/gostop/config/game';
import { bestCard, cardOf, isBonus, isSameMonth, monthOf, rivalOf, without } from '@views/gostop/lib/cards';
import { ownCollectCount } from '@views/gostop/lib/ppuk';
import type {
  FloorChoice,
  Lead,
  PpukState,
  Side,
  Table,
  TurnEvent,
  TurnReport,
} from '@views/gostop/model/types/gostop';

interface MatchStep {
  floor: readonly number[];
  taken: readonly number[];
  events: readonly TurnEvent[];
}

interface TurnOutcome {
  table: Table;
  report: TurnReport;
}

const PAIR_CHOICE_COUNT = 2;
const STACKED_COUNT = 3;

const sameMonthOn = (floor: readonly number[], card: number): number[] => floor.filter((id) => isSameMonth(id, card));

const pickedAmong = (same: readonly number[], picks: readonly number[]): number | undefined =>
  same.find((id) => picks.includes(id));

function matchOnFloor(floor: readonly number[], card: number, picks: readonly number[]): MatchStep {
  const same = sameMonthOn(floor, card);
  if (same.length === 0) return { floor: [...floor, card], taken: [], events: [] };
  if (same.length === PAIR_CHOICE_COUNT) {
    const pick = pickedAmong(same, picks) ?? bestCard(same);
    return { floor: without(floor, [pick]), taken: [card, pick], events: [] };
  }
  const events = same.length === STACKED_COUNT ? [TURN_EVENT.COLLECT] : [];
  return { floor: without(floor, same), taken: [card, ...same], events };
}

function matchWithSameMonthFlip(floor: readonly number[], card: number, flipped: number): MatchStep {
  const same = sameMonthOn(floor, card);
  if (same.length === 1) return { floor: [...floor, card, flipped], taken: [], events: [TURN_EVENT.PPUK] };
  const event = same.length === 0 ? TURN_EVENT.JJOK : TURN_EVENT.TTADAK;
  return { floor: without(floor, same), taken: [card, flipped, ...same], events: [event] };
}

interface Flip {
  bonus: readonly number[];
  flipped: number | null;
  deck: readonly number[];
}

export function flipOf(deck: readonly number[]): Flip {
  const index = deck.findIndex((id) => !isBonus(id));
  if (index < 0) return { bonus: deck, flipped: null, deck: [] };
  return { bonus: deck.slice(0, index), flipped: deck[index] ?? null, deck: deck.slice(index + 1) };
}

export const PASS_LEAD: Lead = { cards: [], shown: [], event: null };

export const plainLead = (card: number): Lead => ({ cards: [card], shown: [], event: null });

function setLeadOf(table: Table, side: Side, card: number, shaken: readonly number[]): Lead {
  if (isBonus(card)) return plainLead(card);
  const held = table.hands[side].filter((id) => isSameMonth(id, card));
  const onFloor = sameMonthOn(table.floor, card).length;
  const hasSet = held.length >= SHAKE_HAND_COUNT;
  const isBomb = hasSet && held.length + onFloor === CARDS_PER_MONTH;
  if (isBomb) return { cards: [card, ...without(held, [card])], shown: held, event: TURN_EVENT.BOMB };
  const isShake = hasSet && onFloor === 0 && !shaken.includes(monthOf(card));
  if (isShake) return { cards: [card], shown: held, event: TURN_EVENT.SHAKE };
  return plainLead(card);
}

export const canShake = (table: Table, side: Side, card: number, shaken: readonly number[]): boolean =>
  setLeadOf(table, side, card, shaken).event === TURN_EVENT.SHAKE;

export function leadOf(table: Table, side: Side, card: number, shaken: readonly number[], wantsShake = true): Lead {
  const lead = setLeadOf(table, side, card, shaken);
  const isDeclined = lead.event === TURN_EVENT.SHAKE && !wantsShake;
  return isDeclined ? plainLead(card) : lead;
}

function matchLead(floor: readonly number[], cards: readonly number[], picks: readonly number[]): MatchStep {
  const [card, ...rest] = cards;
  if (card === undefined) return { floor, taken: [], events: [] };
  if (rest.length === 0) return matchOnFloor(floor, card, picks);
  const same = sameMonthOn(floor, card);
  return { floor: without(floor, same), taken: [...cards, ...same], events: [] };
}

const singleCardOf = (cards: readonly number[]): number | null => (cards.length === 1 ? (cards[0] ?? null) : null);

interface TurnInput {
  floor: readonly number[];
  cards: readonly number[];
  flipped: number | null;
  picks: readonly number[];
}

function matchTurn({ floor, cards, flipped, picks }: TurnInput): MatchStep {
  const first = matchLead(floor, cards, picks);
  if (flipped === null) return first;
  const single = singleCardOf(cards);
  const isSameMonthFlip = single !== null && isSameMonth(single, flipped);
  if (isSameMonthFlip) return matchWithSameMonthFlip(floor, single, flipped);
  const second = matchOnFloor(first.floor, flipped, picks);
  return {
    floor: second.floor,
    taken: [...first.taken, ...second.taken],
    events: [...first.events, ...second.events],
  };
}

const BONUS_STEAL_PENALTY = 0.5;

const stealRank = (id: number): number => cardOf(id).piValue + (isBonus(id) ? BONUS_STEAL_PENALTY : 0);

export function stealPi(captured: readonly number[], count: number): number[] {
  return captured
    .filter((id) => cardOf(id).kind === CARD_KIND.PI && id !== GUKJIN_PI_ID)
    .sort((a, b) => stealRank(a) - stealRank(b))
    .slice(0, count);
}

function isSameWorth(ids: readonly number[]): boolean {
  const [first, ...rest] = ids.map(cardOf);
  if (!first) return true;
  return rest.every(
    (card) =>
      card.kind === first.kind &&
      card.piValue === first.piValue &&
      card.ribbon === first.ribbon &&
      card.isGodori === first.isGodori,
  );
}

function openChoice(floor: readonly number[], card: number, picks: readonly number[]): readonly number[] | null {
  const same = sameMonthOn(floor, card);
  const isPair = same.length === PAIR_CHOICE_COUNT;
  const isOpen = isPair && !isSameWorth(same) && pickedAmong(same, picks) === undefined;
  return isOpen ? same : null;
}

export function nextChoice(table: Table, cards: readonly number[], picks: readonly number[]): FloorChoice | null {
  const { flipped } = flipOf(table.deck);
  const single = singleCardOf(cards);
  const isSameMonthFlip = single !== null && flipped !== null && isSameMonth(single, flipped);
  if (isSameMonthFlip) return null;
  const playedOptions = single === null ? null : openChoice(table.floor, single, picks);
  const hasPlayedChoice = single !== null && playedOptions !== null;
  if (hasPlayedChoice) return { source: CHOICE_SOURCE.PLAYED, card: single, options: playedOptions };
  if (flipped === null) return null;
  const flippedOptions = openChoice(matchLead(table.floor, cards, picks).floor, flipped, picks);
  return flippedOptions ? { source: CHOICE_SOURCE.FLIPPED, card: flipped, options: flippedOptions } : null;
}

export function bestPicks(table: Table, cards: readonly number[], picks: readonly number[] = []): readonly number[] {
  const choice = nextChoice(table, cards, picks);
  return choice ? bestPicks(table, cards, [...picks, bestCard(choice.options)]) : picks;
}

function turnEvents(lead: Lead, step: MatchStep, deckLeft: number): TurnEvent[] {
  const isSweep = step.floor.length === 0 && step.taken.length > 0 && deckLeft > 0;
  return [...(lead.event ? [lead.event] : []), ...step.events, ...(isSweep ? [TURN_EVENT.SWEEP] : [])];
}

const NO_STACKS: PpukState['stacks'] = {};

export function resolveTurn(
  table: Table,
  side: Side,
  lead: Lead,
  picks: readonly number[] = [],
  stacks: PpukState['stacks'] = NO_STACKS,
): TurnOutcome {
  const { bonus, flipped, deck } = flipOf(table.deck);
  const step = matchTurn({ floor: table.floor, cards: lead.cards, flipped, picks });
  const ownCollects = Array.from({ length: ownCollectCount(stacks, side, step.taken) }, () => TURN_EVENT.JA_PPUK);
  const bonusEvents = bonus.length > 0 ? [TURN_EVENT.BONUS] : [];
  const turnsLeft = deck.filter((id) => !isBonus(id)).length;
  const events = [...turnEvents(lead, step, turnsLeft), ...ownCollects, ...bonusEvents];
  const rival = rivalOf(side);
  const stealCount = events.filter((event) => STEALING_EVENTS.has(event)).length + bonus.length;
  const stolen = stealPi(table.captured[rival], stealCount);

  return {
    table: {
      hands: { ...table.hands, [side]: without(table.hands[side], lead.cards) },
      floor: step.floor,
      deck,
      captured: {
        ...table.captured,
        [side]: [...table.captured[side], ...step.taken, ...bonus, ...stolen],
        [rival]: without(table.captured[rival], stolen),
      },
    },
    report: { side, played: lead.cards, shown: lead.shown, flipped, taken: step.taken, stolen, bonus, events },
  };
}

export function resolveBonus(table: Table, side: Side, card: number): TurnOutcome {
  const rival = rivalOf(side);
  const [drawn, ...deck] = table.deck;
  const stolen = stealPi(table.captured[rival], 1);
  const hand = without(table.hands[side], [card]);
  return {
    table: {
      hands: { ...table.hands, [side]: drawn === undefined ? hand : [...hand, drawn] },
      floor: table.floor,
      deck,
      captured: {
        ...table.captured,
        [side]: [...table.captured[side], card, ...stolen],
        [rival]: without(table.captured[rival], stolen),
      },
    },
    report: {
      side,
      played: [card],
      shown: [],
      flipped: null,
      taken: [],
      stolen,
      bonus: [card],
      events: [TURN_EVENT.BONUS],
    },
  };
}
