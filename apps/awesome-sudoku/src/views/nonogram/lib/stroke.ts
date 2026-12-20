import { CELL, MARK_MODE } from '@views/nonogram/config/board';
import { STROKE_AXIS } from '@views/nonogram/config/game';
import type { StrokeAxis } from '@views/nonogram/model/types/game';
import type { CellState, MarkMode } from '@views/nonogram/model/types/nonogram';

const MARK_OF: Record<MarkMode, CellState> = {
  [MARK_MODE.FILL]: CELL.FILLED,
  [MARK_MODE.CROSS]: CELL.CROSSED,
};

export const markedState = (from: CellState, mode: MarkMode): CellState =>
  from === MARK_OF[mode] ? CELL.BLANK : MARK_OF[mode];

export const lockAxis = (start: number, end: number, size: number): StrokeAxis => {
  const rowDelta = Math.abs(Math.floor(end / size) - Math.floor(start / size));
  const colDelta = Math.abs((end % size) - (start % size));
  return rowDelta > colDelta ? STROKE_AXIS.COL : STROKE_AXIS.ROW;
};

const step = (from: number, to: number): number => Math.sign(to - from);

export const cellsAlong = (start: number, end: number, axis: StrokeAxis, size: number): number[] => {
  const row = Math.floor(start / size);
  const col = start % size;
  if (axis === STROKE_AXIS.ROW) {
    const target = end % size;
    const count = Math.abs(target - col) + 1;
    return Array.from({ length: count }, (_, index) => row * size + col + index * step(col, target));
  }
  const target = Math.floor(end / size);
  const count = Math.abs(target - row) + 1;
  return Array.from({ length: count }, (_, index) => (row + index * step(row, target)) * size + col);
};

export const paintCells = (
  base: readonly CellState[],
  targets: readonly number[],
  from: CellState,
  to: CellState,
): CellState[] => {
  const next = [...base];
  targets.forEach((cell) => {
    if (next[cell] === from) next[cell] = to;
  });
  return next;
};
