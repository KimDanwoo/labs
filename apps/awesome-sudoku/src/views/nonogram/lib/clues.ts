import { allCols, allRows } from '@views/nonogram/lib/lines';
import type { Clue, NonogramPuzzle } from '@views/nonogram/model/types/nonogram';

export const runsOf = (line: readonly boolean[]): Clue => {
  const runs: number[] = [];
  let run = 0;
  line.forEach((isFilled) => {
    if (isFilled) {
      run += 1;
      return;
    }
    if (run > 0) runs.push(run);
    run = 0;
  });
  if (run > 0) runs.push(run);
  return runs;
};

const cluesOf = (solution: readonly boolean[], lines: readonly number[][]): Clue[] =>
  lines.map((cells) => runsOf(cells.map((cell) => solution[cell] === true)));

export const puzzleOf = (size: number, solution: readonly boolean[]): NonogramPuzzle => ({
  size,
  solution,
  rows: cluesOf(solution, allRows(size)),
  cols: cluesOf(solution, allCols(size)),
});
