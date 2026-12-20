import { KNOWN } from '@views/nonogram/config/board';
import { allCols, allRows } from '@views/nonogram/lib/lines';
import { solveLine } from '@views/nonogram/lib/lineSolver';
import type { Clue, Known } from '@views/nonogram/model/types/nonogram';

interface Line {
  clue: Clue;
  cells: readonly number[];
}

export interface ClueSet {
  size: number;
  rows: readonly Clue[];
  cols: readonly Clue[];
}

const linesOf = ({ size, rows, cols }: ClueSet): Line[] => [
  ...allRows(size).map((cells, index) => ({ clue: rows[index] ?? [], cells })),
  ...allCols(size).map((cells, index) => ({ clue: cols[index] ?? [], cells })),
];

const linesByCell = (lines: readonly Line[], cellCount: number): number[][] => {
  const byCell = Array.from({ length: cellCount }, (): number[] => []);
  lines.forEach(({ cells }, lineIndex) => cells.forEach((cell) => byCell[cell]?.push(lineIndex)));
  return byCell;
};

export const solveByLines = (clues: ClueSet): Known[] | null => {
  const cellCount = clues.size * clues.size;
  const grid: Known[] = Array.from({ length: cellCount }, () => KNOWN.UNKNOWN);
  const lines = linesOf(clues);
  const touching = linesByCell(lines, cellCount);
  const queue = new Set(lines.map((_, index) => index));

  for (const lineIndex of queue) {
    queue.delete(lineIndex);
    const line = lines[lineIndex];
    if (!line) continue;
    const solved = solveLine(
      line.clue,
      line.cells.map((cell) => grid[cell] ?? KNOWN.UNKNOWN),
    );
    if (!solved) return null;
    line.cells.forEach((cell, position) => {
      const next = solved[position] ?? KNOWN.UNKNOWN;
      if (next === grid[cell]) return;
      grid[cell] = next;
      touching[cell]?.forEach((other) => queue.add(other));
    });
  }
  return grid;
};

export const isLineSolvable = (clues: ClueSet): boolean =>
  solveByLines(clues)?.every((cell) => cell !== KNOWN.UNKNOWN) ?? false;
