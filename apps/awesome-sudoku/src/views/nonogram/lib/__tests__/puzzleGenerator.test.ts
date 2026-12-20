import { KNOWN } from '@views/nonogram/config/board';
import { NONOGRAM_DIFFICULTY, NONOGRAM_LEVEL } from '@views/nonogram/config/difficulty';
import { runsOf } from '@views/nonogram/lib/clues';
import { solveByLines } from '@views/nonogram/lib/gridSolver';
import { allCols } from '@views/nonogram/lib/lines';
import { generateNonogram } from '@views/nonogram/lib/puzzleGenerator';
import type { NonogramPuzzle } from '@views/nonogram/model/types/nonogram';
import { describe, expect, it } from 'vitest';

import { seededRandom } from '@views/nonogram/lib/__tests__/seededRandom';

const rowOptions = (clue: readonly number[], size: number): boolean[][] =>
  Array.from({ length: 2 ** size }, (_, bits) =>
    Array.from({ length: size }, (_unused, cell) => (bits & (1 << cell)) !== 0),
  ).filter((row) => runsOf(row).join() === clue.join());

const countSolutions = (puzzle: NonogramPuzzle): number => {
  const options = puzzle.rows.map((clue) => rowOptions(clue, puzzle.size));
  const columns = allCols(puzzle.size);
  let count = 0;
  const walk = (rows: boolean[][]): void => {
    if (rows.length === puzzle.size) {
      const grid = rows.flat();
      const isMatch = columns.every(
        (cells, col) => runsOf(cells.map((cell) => grid[cell] === true)).join() === puzzle.cols[col]?.join(),
      );
      if (isMatch) count += 1;
      return;
    }
    options[rows.length]?.forEach((row) => walk([...rows, row]));
  };
  walk([]);
  return count;
};

describe('generateNonogram', () => {
  it('난이도마다 정해진 크기로 만들고 단서는 정답과 맞는다', () => {
    const random = seededRandom(3);
    Object.values(NONOGRAM_LEVEL).forEach((level) => {
      const puzzle = generateNonogram(level, random);
      const { size } = NONOGRAM_DIFFICULTY[level];
      expect(puzzle.size).toBe(size);
      expect(puzzle.solution).toHaveLength(size * size);
      expect(puzzle.rows).toHaveLength(size);
      expect(puzzle.cols).toHaveLength(size);
    });
  });

  it('줄 단위 추론만으로 정답 전체가 나온다', () => {
    const random = seededRandom(11);
    Object.values(NONOGRAM_LEVEL).forEach((level) => {
      const puzzle = generateNonogram(level, random);
      const expected = puzzle.solution.map((isFilled) => (isFilled ? KNOWN.FILLED : KNOWN.EMPTY));
      expect(solveByLines(puzzle)).toEqual(expected);
    });
  });

  it('쉬움 퍼즐은 답이 하나뿐이다', () => {
    const random = seededRandom(5);
    for (let round = 0; round < 20; round += 1) {
      expect(countSolutions(generateNonogram(NONOGRAM_LEVEL.EASY, random))).toBe(1);
    }
  });
});
