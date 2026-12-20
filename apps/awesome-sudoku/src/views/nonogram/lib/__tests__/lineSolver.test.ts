import { KNOWN } from '@views/nonogram/config/board';
import { runsOf } from '@views/nonogram/lib/clues';
import { solveLine } from '@views/nonogram/lib/lineSolver';
import type { Known } from '@views/nonogram/model/types/nonogram';
import { describe, expect, it } from 'vitest';

import { seededRandom } from '@views/nonogram/lib/__tests__/seededRandom';

const { UNKNOWN: U, EMPTY: E, FILLED: F } = KNOWN;

const allFillings = (length: number): boolean[][] =>
  Array.from({ length: 2 ** length }, (_, bits) =>
    Array.from({ length }, (_unused, cell) => (bits & (1 << cell)) !== 0),
  );

const fits = (filling: readonly boolean[], line: readonly Known[]): boolean =>
  line.every((known, cell) => known === U || (known === F) === filling[cell]);

const bruteForce = (clue: readonly number[], line: readonly Known[]): Known[] | null => {
  const matches = allFillings(line.length).filter(
    (filling) => fits(filling, line) && runsOf(filling).join() === clue.join(),
  );
  if (matches.length === 0) return null;
  return line.map((_, cell) => {
    const isAlwaysFilled = matches.every((filling) => filling[cell]);
    const isAlwaysEmpty = matches.every((filling) => !filling[cell]);
    if (isAlwaysFilled) return F;
    return isAlwaysEmpty ? E : U;
  });
};

describe('solveLine', () => {
  it('겹치는 칸만 칠해진 것으로 확정한다', () => {
    expect(solveLine([4], [U, U, U, U, U])).toEqual([U, F, F, F, U]);
  });

  it('단서가 없으면 모두 빈칸이다', () => {
    expect(solveLine([], [U, U, U])).toEqual([E, E, E]);
  });

  it('알고 있는 칸과 맞지 않으면 null을 돌려준다', () => {
    expect(solveLine([2], [F, E, F])).toBeNull();
  });

  it('무작위 줄에서 모든 경우를 따진 결과와 같다', () => {
    const random = seededRandom(7);
    for (let round = 0; round < 400; round += 1) {
      const length = 1 + Math.floor(random() * 8);
      const answer = Array.from({ length }, () => random() < 0.55);
      const clue = runsOf(answer);
      const line = answer.map((isFilled): Known => {
        if (random() < 0.6) return U;
        return isFilled ? F : E;
      });
      const flipped = (known: Known): Known => (known === F ? E : F);
      const noisy = line.map((known): Known => (random() < 0.1 ? flipped(known) : known));
      expect(solveLine(clue, noisy)).toEqual(bruteForce(clue, noisy));
    }
  });
});
