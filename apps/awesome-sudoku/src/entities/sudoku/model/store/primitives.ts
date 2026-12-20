import { NUMBER_COUNTS } from '@entities/sudoku/config/board';
import { GAME_LEVEL, GAME_MODE, HINTS_REMAINING } from '@entities/sudoku/config/game';
import { SUDOKU_KEY } from '@entities/sudoku/config/storage';
import { createEmptyBoard, createEmptyGrid, createEmptyHighlights } from '@entities/sudoku/model/services/common';
import type { CellHighlight, Position, SudokuCell } from '@entities/sudoku/model/types/board';
import type { Difficulty, GameMode, KillerCage } from '@entities/sudoku/model/types/game';
import { createAccountStorage } from '@shared/lib/accountStorage';
import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

export const boardAtom = atomWithStorage<SudokuCell[][]>(
  SUDOKU_KEY.BOARD,
  createEmptyBoard(),
  createAccountStorage<SudokuCell[][]>(),
);
export const solutionAtom = atomWithStorage<number[][]>(
  SUDOKU_KEY.SOLUTION,
  createEmptyGrid(),
  createAccountStorage<number[][]>(),
);
export const selectedCellAtom = atomWithStorage<Position | null>(
  SUDOKU_KEY.SELECTED_CELL,
  null,
  createAccountStorage<Position | null>(),
);
export const isCompletedAtom = atomWithStorage<boolean>(
  SUDOKU_KEY.IS_COMPLETED,
  false,
  createAccountStorage<boolean>(),
);
export const isSuccessAtom = atomWithStorage<boolean>(SUDOKU_KEY.IS_SUCCESS, false, createAccountStorage<boolean>());
export const currentTimeAtom = atomWithStorage<number>(SUDOKU_KEY.CURRENT_TIME, 0, createAccountStorage<number>());
export const timerActiveAtom = atomWithStorage<boolean>(
  SUDOKU_KEY.TIMER_ACTIVE,
  false,
  createAccountStorage<boolean>(),
);
export const difficultyAtom = atomWithStorage<Difficulty>(
  SUDOKU_KEY.DIFFICULTY,
  GAME_LEVEL.MEDIUM,
  createAccountStorage<Difficulty>(),
);
export const numberCountsAtom = atomWithStorage<Record<number, number>>(
  SUDOKU_KEY.NUMBER_COUNTS,
  NUMBER_COUNTS,
  createAccountStorage<Record<number, number>>(),
);
export const hintsRemainingAtom = atomWithStorage<number>(
  SUDOKU_KEY.HINTS_REMAINING,
  HINTS_REMAINING,
  createAccountStorage<number>(),
);
export const mistakeCountAtom = atomWithStorage<number>(SUDOKU_KEY.MISTAKE_COUNT, 0, createAccountStorage<number>());
export const gameModeAtom = atomWithStorage<GameMode>(
  SUDOKU_KEY.GAME_MODE,
  GAME_MODE.CLASSIC,
  createAccountStorage<GameMode>(),
);
export const cagesAtom = atomWithStorage<KillerCage[]>(SUDOKU_KEY.CAGES, [], createAccountStorage<KillerCage[]>());

export const PERSISTED_GAME_ATOMS = [
  boardAtom,
  solutionAtom,
  selectedCellAtom,
  isCompletedAtom,
  isSuccessAtom,
  currentTimeAtom,
  timerActiveAtom,
  difficultyAtom,
  numberCountsAtom,
  hintsRemainingAtom,
  mistakeCountAtom,
  gameModeAtom,
  cagesAtom,
] as const;

export const isNoteModeAtom = atom(false);
export const isGeneratingAtom = atom(false);
export const isGameReadyAtom = atom(false);
export const highlightedCellsAtom = atom<Record<string, CellHighlight>>(createEmptyHighlights());
