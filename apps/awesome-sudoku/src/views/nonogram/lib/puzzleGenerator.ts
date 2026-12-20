import { GENERATION, NONOGRAM_DIFFICULTY } from '@views/nonogram/config/difficulty';
import { puzzleOf } from '@views/nonogram/lib/clues';
import { isLineSolvable } from '@views/nonogram/lib/gridSolver';
import type { NonogramLevel, NonogramPuzzle, Random } from '@views/nonogram/model/types/nonogram';

const randomSolution = (size: number, density: number, random: Random): boolean[] =>
  Array.from({ length: size * size }, () => random() < density);

const tryDensity = (size: number, density: number, random: Random): NonogramPuzzle | null => {
  for (let attempt = 0; attempt < GENERATION.ATTEMPTS_PER_DENSITY; attempt += 1) {
    const puzzle = puzzleOf(size, randomSolution(size, density, random));
    if (isLineSolvable(puzzle)) return puzzle;
  }
  return null;
};

export const generateNonogram = (level: NonogramLevel, random: Random = Math.random): NonogramPuzzle => {
  const { size, density: start } = NONOGRAM_DIFFICULTY[level];
  for (let density = start; density < GENERATION.MAX_DENSITY; density += GENERATION.DENSITY_STEP) {
    const puzzle = tryDensity(size, density, random);
    if (puzzle) return puzzle;
  }
  return puzzleOf(size, randomSolution(size, GENERATION.MAX_DENSITY, random));
};
