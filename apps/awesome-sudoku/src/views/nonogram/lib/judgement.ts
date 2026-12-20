import { CELL } from '@views/nonogram/config/board';
import { runsOf } from '@views/nonogram/lib/clues';
import type { CellState, Clue } from '@views/nonogram/model/types/nonogram';

export const isSolved = (cells: readonly CellState[], solution: readonly boolean[]): boolean =>
  solution.length > 0 && solution.every((isFilled, cell) => (cells[cell] === CELL.FILLED) === isFilled);

const sameRuns = (left: Clue, right: Clue): boolean =>
  left.length === right.length && left.every((run, index) => run === right[index]);

export const isLineDone = (cells: readonly CellState[], line: readonly number[], clue: Clue): boolean =>
  sameRuns(runsOf(line.map((cell) => cells[cell] === CELL.FILLED)), clue);
