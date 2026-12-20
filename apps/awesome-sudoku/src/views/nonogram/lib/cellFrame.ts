import { ARROW_STEP, BLOCK_SIZE } from '@views/nonogram/config/board';
import { CELL_BOTTOM, CELL_RIGHT } from '@views/nonogram/config/boardView';

type Edge = keyof typeof CELL_RIGHT;

const edgeOf = (index: number, size: number): Edge => {
  if (index === size - 1) return 'last';
  return (index + 1) % BLOCK_SIZE === 0 ? 'block' : 'plain';
};

export const cellFrame = (cell: number, size: number): string =>
  `${CELL_RIGHT[edgeOf(cell % size, size)]} ${CELL_BOTTOM[edgeOf(Math.floor(cell / size), size)]}`;

export const isSameLine = (cell: number, other: number | null, size: number): boolean => {
  if (other === null) return false;
  const isSameRow = Math.floor(cell / size) === Math.floor(other / size);
  return isSameRow || cell % size === other % size;
};

export const movedCell = (cell: number, size: number, delta: { row: number; col: number }): number => {
  const row = Math.min(size - 1, Math.max(0, Math.floor(cell / size) + delta.row));
  const col = Math.min(size - 1, Math.max(0, (cell % size) + delta.col));
  return row * size + col;
};

export const isArrowKey = (key: string): key is keyof typeof ARROW_STEP => key in ARROW_STEP;
