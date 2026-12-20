import { isPlainObject } from '@shared/lib/plainObject';
import { CELL } from '@views/nonogram/config/board';
import { NONOGRAM_DIFFICULTY, NONOGRAM_LEVEL } from '@views/nonogram/config/difficulty';
import { GAME_PHASE, HINTS_BY_LEVEL } from '@views/nonogram/config/game';
import { puzzleOf } from '@views/nonogram/lib/clues';
import type { GameState, SavedNonogram } from '@views/nonogram/model/types/game';
import type { CellState, NonogramLevel } from '@views/nonogram/model/types/nonogram';

const LEVELS: readonly unknown[] = Object.values(NONOGRAM_LEVEL);
const CELL_STATES: readonly unknown[] = Object.values(CELL);

const isLevel = (value: unknown): value is NonogramLevel => LEVELS.includes(value);
const isCellState = (value: unknown): value is CellState => CELL_STATES.includes(value);
const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
const isCount = (value: unknown, max: number): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) <= max;

function listOf<Item>(raw: unknown, length: number, isItem: (value: unknown) => value is Item): Item[] | null {
  if (!Array.isArray(raw)) return null;
  const isValid = raw.length === length && raw.every(isItem);
  return isValid ? raw : null;
}

export function parseSavedNonogram(raw: unknown): SavedNonogram | null {
  if (!isPlainObject(raw)) return null;
  const { level, hintsRemaining, elapsedSeconds } = raw;
  if (!isLevel(level)) return null;
  const { size } = NONOGRAM_DIFFICULTY[level];
  const solution = isPlainObject(raw.puzzle) ? listOf(raw.puzzle.solution, size * size, isBoolean) : null;
  const cells = listOf(raw.cells, size * size, isCellState);
  const hasCounts = isCount(hintsRemaining, HINTS_BY_LEVEL[level]) && isCount(elapsedSeconds, Number.MAX_SAFE_INTEGER);
  const isValid = solution !== null && cells !== null && hasCounts;
  return isValid ? { level, puzzle: puzzleOf(size, solution), cells, hintsRemaining, elapsedSeconds } : null;
}

export function savedNonogramOf(state: GameState, elapsedSeconds: number): SavedNonogram | null {
  const { phase, level, puzzle, hintsRemaining } = state;
  const isUnfinished = phase === GAME_PHASE.PLAYING && puzzle !== null;
  if (!isUnfinished) return null;
  return { level, puzzle, cells: state.stroke?.base ?? state.cells, hintsRemaining, elapsedSeconds };
}
