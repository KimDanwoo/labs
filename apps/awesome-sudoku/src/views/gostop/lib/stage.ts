import { CHOICE_SOURCE } from '@views/gostop/config/game';
import { without } from '@views/gostop/lib/cards';
import { flipOf } from '@views/gostop/lib/turn';
import type { PendingPlay, Side, Table } from '@views/gostop/model/types/gostop';

export interface TableStage {
  table: Table;
  held: number | null;
  revealed: number | null;
}

export const liftedTable = (prev: Table, side: Side, card: number): Table => ({
  ...prev,
  hands: { ...prev.hands, [side]: without(prev.hands[side], [card]) },
});

export const playedTable = (prev: Table, side: Side, cards: readonly number[]): Table => ({
  ...prev,
  hands: { ...prev.hands, [side]: without(prev.hands[side], cards) },
  floor: [...prev.floor, ...cards],
});

export function revealedTable(table: Table, side: Side): Table {
  const { bonus, deck } = flipOf(table.deck);
  return { ...table, deck, captured: { ...table.captured, [side]: [...table.captured[side], ...bonus] } };
}

export function choiceStage(table: Table, side: Side, pending: PendingPlay): TableStage {
  const { lead, choice } = pending;
  if (choice.source === CHOICE_SOURCE.PLAYED)
    return { table: liftedTable(table, side, choice.card), held: choice.card, revealed: null };
  return { table: revealedTable(playedTable(table, side, lead.cards), side), held: null, revealed: choice.card };
}
