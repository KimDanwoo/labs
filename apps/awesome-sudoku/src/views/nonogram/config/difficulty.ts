import type { DifficultySpec, NonogramLevel } from '@views/nonogram/model/types/nonogram';

export const NONOGRAM_LEVEL = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
} as const;

export const NONOGRAM_DIFFICULTY: Record<NonogramLevel, DifficultySpec> = {
  [NONOGRAM_LEVEL.EASY]: { size: 5, density: 0.6 },
  [NONOGRAM_LEVEL.MEDIUM]: { size: 10, density: 0.58 },
  [NONOGRAM_LEVEL.HARD]: { size: 12, density: 0.55 },
};

export const GENERATION = {
  ATTEMPTS_PER_DENSITY: 40,
  DENSITY_STEP: 0.05,
  MAX_DENSITY: 1,
} as const;
