import type { RandomInt } from '@shared/lib/random';
import { CARDS_PER_MONTH, FULL_DECK_IDS } from '@views/gostop/config/cards';
import { FLOOR_SIZE, HAND_SIZE, SIDE } from '@views/gostop/config/game';
import { isBonus, monthOf, without } from '@views/gostop/lib/cards';
import type { Table } from '@views/gostop/model/types/gostop';

const FLOOR_START = HAND_SIZE * 2;
const DECK_START = FLOOR_START + FLOOR_SIZE;

export function shuffleDeck(random: RandomInt): number[] {
  const deck = [...FULL_DECK_IDS];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const target = random(index + 1);
    [deck[index], deck[target]] = [deck[target] ?? 0, deck[index] ?? 0];
  }
  return deck;
}

function withFloorBonus(table: Table): Table {
  const bonus = table.floor.filter(isBonus);
  if (bonus.length === 0) return table;
  return withFloorBonus({
    ...table,
    floor: [...without(table.floor, bonus), ...table.deck.slice(0, bonus.length)],
    deck: table.deck.slice(bonus.length),
    captured: { ...table.captured, [SIDE.ME]: [...table.captured[SIDE.ME], ...bonus] },
  });
}

export const laidTable = (deck: readonly number[]): Table => ({
  hands: { [SIDE.ME]: deck.slice(0, HAND_SIZE), [SIDE.COMPUTER]: deck.slice(HAND_SIZE, FLOOR_START) },
  floor: deck.slice(FLOOR_START, DECK_START),
  deck: deck.slice(DECK_START),
  captured: { [SIDE.ME]: [], [SIDE.COMPUTER]: [] },
});

export const dealTable = (deck: readonly number[]): Table => withFloorBonus(laidTable(deck));

export function hasFullMonth(ids: readonly number[]): boolean {
  const counts = new Map<number, number>();
  return ids.some((id) => {
    if (isBonus(id)) return false;
    const count = (counts.get(monthOf(id)) ?? 0) + 1;
    counts.set(monthOf(id), count);
    return count === CARDS_PER_MONTH;
  });
}

export function shuffleDealableDeck(random: RandomInt): number[] {
  let deck = shuffleDeck(random);
  while (hasFullMonth(dealTable(deck).floor)) deck = shuffleDeck(random);
  return deck;
}
