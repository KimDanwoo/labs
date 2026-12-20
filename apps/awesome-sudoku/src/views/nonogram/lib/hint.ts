import { CELL } from '@views/nonogram/config/board';
import type { CellChange } from '@views/nonogram/model/types/game';
import type { CellState } from '@views/nonogram/model/types/nonogram';

const answerOf = (isFilled: boolean): CellState => (isFilled ? CELL.FILLED : CELL.CROSSED);

const isWrongFill = (state: CellState | undefined, isFilled: boolean): boolean => state === CELL.FILLED && !isFilled;

const isUnrevealed = (state: CellState | undefined, isFilled: boolean): boolean =>
  isFilled ? state !== CELL.FILLED : state === CELL.BLANK;

const changesWhere = (
  cells: readonly CellState[],
  solution: readonly boolean[],
  matches: (state: CellState | undefined, isFilled: boolean) => boolean,
): CellChange[] =>
  solution.flatMap((isFilled, cell): CellChange[] => {
    const from = cells[cell];
    const isCandidate = from !== undefined && matches(from, isFilled);
    return isCandidate ? [{ cell, from, to: answerOf(isFilled) }] : [];
  });

export const pickHint = (
  cells: readonly CellState[],
  solution: readonly boolean[],
  roll: number,
): CellChange | null => {
  const wrong = changesWhere(cells, solution, isWrongFill);
  const candidates = wrong.length > 0 ? wrong : changesWhere(cells, solution, isUnrevealed);
  return candidates[Math.floor(roll * candidates.length)] ?? null;
};
