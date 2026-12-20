import { KNOWN } from '@views/nonogram/config/board';
import type { Clue, Known } from '@views/nonogram/model/types/nonogram';

type Table = boolean[][];

interface LineView {
  clue: Clue;
  size: number;
  canEmpty: (cell: number) => boolean;
  canFillSpan: (start: number, end: number) => boolean;
}

const blockAt = (clue: Clue, index: number): number => clue[index] ?? 0;

const viewOf = (clue: Clue, line: readonly Known[]): LineView => {
  const emptyBefore = [0];
  line.forEach((cell, index) => emptyBefore.push((emptyBefore[index] ?? 0) + (cell === KNOWN.EMPTY ? 1 : 0)));
  return {
    clue,
    size: line.length,
    canEmpty: (cell) => line[cell] !== KNOWN.FILLED,
    canFillSpan: (start, end) => (emptyBefore[end] ?? 0) - (emptyBefore[start] ?? 0) === 0,
  };
};

const emptyTable = (rows: number, cols: number): Table =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => false));

const at = (table: Table, row: number, col: number): boolean => table[row]?.[col] === true;

const set = (table: Table, row: number, col: number): void => {
  const cells = table[row];
  if (cells) cells[col] = true;
};

const fitsBefore = (view: LineView, before: Table, block: number, start: number): boolean => {
  if (block === 0) return at(before, 0, start);
  return start >= 1 && view.canEmpty(start - 1) && at(before, block, start - 1);
};

const fitsAfter = (view: LineView, after: Table, block: number, end: number): boolean => {
  const last = view.clue.length - 1;
  if (block === last) return at(after, view.clue.length, end);
  return end < view.size && view.canEmpty(end) && at(after, block + 1, end + 1);
};

const placementsBefore = (view: LineView): Table => {
  const { clue, size } = view;
  const before = emptyTable(clue.length + 1, size + 1);
  set(before, 0, 0);
  for (let block = 0; block <= clue.length; block += 1) {
    for (let end = 0; end <= size; end += 1) {
      const isGap = end >= 1 && at(before, block, end - 1) && view.canEmpty(end - 1);
      const start = end - blockAt(clue, block - 1);
      const isBlockEnd =
        block >= 1 && start >= 0 && view.canFillSpan(start, end) && fitsBefore(view, before, block - 1, start);
      const isReachable = isGap || isBlockEnd;
      if (isReachable) set(before, block, end);
    }
  }
  return before;
};

const placementsAfter = (view: LineView): Table => {
  const { clue, size } = view;
  const after = emptyTable(clue.length + 1, size + 1);
  set(after, clue.length, size);
  for (let block = clue.length; block >= 0; block -= 1) {
    for (let start = size; start >= 0; start -= 1) {
      const isGap = start < size && at(after, block, start + 1) && view.canEmpty(start);
      const end = start + blockAt(clue, block);
      const isBlockStart =
        block < clue.length && end <= size && view.canFillSpan(start, end) && fitsAfter(view, after, block, end);
      const isReachable = isGap || isBlockStart;
      if (isReachable) set(after, block, start);
    }
  }
  return after;
};

const emptyPossible = (view: LineView, before: Table, after: Table, cell: number): boolean => {
  const splits = Array.from({ length: view.clue.length + 1 }, (_, block) => block);
  return view.canEmpty(cell) && splits.some((block) => at(before, block, cell) && at(after, block, cell + 1));
};

const filledPossible = (view: LineView, before: Table, after: Table): boolean[] => {
  const marks = Array.from({ length: view.size + 1 }, () => 0);
  view.clue.forEach((length, block) => {
    for (let start = 0; start + length <= view.size; start += 1) {
      const end = start + length;
      const canPlace =
        view.canFillSpan(start, end) && fitsBefore(view, before, block, start) && fitsAfter(view, after, block, end);
      if (!canPlace) continue;
      marks[start] = (marks[start] ?? 0) + 1;
      marks[end] = (marks[end] ?? 0) - 1;
    }
  });
  let running = 0;
  return Array.from({ length: view.size }, (_, cell) => {
    running += marks[cell] ?? 0;
    return running > 0;
  });
};

const settleCell = (canFill: boolean, canEmpty: boolean): Known | null => {
  const isOpen = canFill && canEmpty;
  if (isOpen) return KNOWN.UNKNOWN;
  if (canFill) return KNOWN.FILLED;
  return canEmpty ? KNOWN.EMPTY : null;
};

export const solveLine = (clue: Clue, line: readonly Known[]): Known[] | null => {
  const view = viewOf(clue, line);
  const before = placementsBefore(view);
  if (!at(before, clue.length, view.size)) return null;
  const after = placementsAfter(view);
  const canFill = filledPossible(view, before, after);
  const settled = line.map((_, cell) => settleCell(canFill[cell] === true, emptyPossible(view, before, after, cell)));
  return settled.every((cell) => cell !== null) ? settled : null;
};
