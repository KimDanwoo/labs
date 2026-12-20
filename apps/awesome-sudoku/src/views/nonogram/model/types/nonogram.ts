import type { CELL, KNOWN, MARK_MODE } from '@views/nonogram/config/board';
import type { NONOGRAM_LEVEL } from '@views/nonogram/config/difficulty';

export type NonogramLevel = (typeof NONOGRAM_LEVEL)[keyof typeof NONOGRAM_LEVEL];
export type CellState = (typeof CELL)[keyof typeof CELL];
export type MarkMode = (typeof MARK_MODE)[keyof typeof MARK_MODE];
export type Known = (typeof KNOWN)[keyof typeof KNOWN];
export type Clue = readonly number[];
export type Random = () => number;

export interface DifficultySpec {
  size: number;
  density: number;
}

export interface NonogramPuzzle {
  size: number;
  solution: readonly boolean[];
  rows: readonly Clue[];
  cols: readonly Clue[];
}
