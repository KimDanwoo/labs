import type { CellChange, HistoryEntry } from '@views/nonogram/model/types/game';
import type { CellState } from '@views/nonogram/model/types/nonogram';

export const changesBetween = (before: readonly CellState[], after: readonly CellState[]): HistoryEntry =>
  after.flatMap((to, cell): CellChange[] => {
    const from = before[cell];
    const isUnchanged = from === undefined || from === to;
    return isUnchanged ? [] : [{ cell, from, to }];
  });

export const applyForward = (cells: readonly CellState[], entry: HistoryEntry): CellState[] => {
  const next = [...cells];
  entry.forEach(({ cell, to }) => {
    next[cell] = to;
  });
  return next;
};

export const applyBackward = (cells: readonly CellState[], entry: HistoryEntry): CellState[] => {
  const next = [...cells];
  entry.forEach(({ cell, from }) => {
    next[cell] = from;
  });
  return next;
};
