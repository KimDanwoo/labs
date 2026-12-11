import { isPlainObject } from '@shared/lib/plainObject';
import { EDGE } from '@views/slitherlink/config/board';
import { SLITHERLINK_DIFFICULTY, SLITHERLINK_LEVEL } from '@views/slitherlink/config/difficulty';
import { GAME_PHASE, HINTS_BY_LEVEL } from '@views/slitherlink/config/game';
import { getTopology } from '@views/slitherlink/lib/topology';
import type { GameState, SavedSlitherlink } from '@views/slitherlink/model/types/game';
import type { Clue, EdgeState, SlitherlinkLevel, SlitherlinkPuzzle } from '@views/slitherlink/model/types/slitherlink';

const MAX_CLUE = 3;
const LEVELS: readonly unknown[] = Object.values(SLITHERLINK_LEVEL);
const EDGE_STATES: readonly unknown[] = Object.values(EDGE);
const SOLUTION_STATES: readonly unknown[] = [EDGE.LINE, EDGE.CROSS];

const isLevel = (value: unknown): value is SlitherlinkLevel => LEVELS.includes(value);
const isClue = (value: unknown): value is Clue =>
  value === null || (Number.isInteger(value) && Number(value) >= 0 && Number(value) <= MAX_CLUE);
const isEdgeState = (value: unknown): value is EdgeState => EDGE_STATES.includes(value);
const isSolutionEdge = (value: unknown): value is EdgeState => SOLUTION_STATES.includes(value);
const isCount = (value: unknown, max: number): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) <= max;

function listOf<Item>(raw: unknown, length: number, isItem: (value: unknown) => value is Item): Item[] | null {
  if (!Array.isArray(raw)) return null;
  const isValid = raw.length === length && raw.every(isItem);
  return isValid ? raw : null;
}

function parsePuzzle(raw: unknown, level: SlitherlinkLevel): SlitherlinkPuzzle | null {
  if (!isPlainObject(raw)) return null;
  const { size } = SLITHERLINK_DIFFICULTY[level];
  if (raw.size !== size) return null;
  const topology = getTopology(size);
  const clues = listOf(raw.clues, topology.cellCount, isClue);
  const solution = listOf(raw.solution, topology.edgeVertices.length, isSolutionEdge);
  const isValid = clues !== null && solution !== null;
  return isValid ? { size, clues, solution } : null;
}

export function parseSavedSlitherlink(raw: unknown): SavedSlitherlink | null {
  if (!isPlainObject(raw)) return null;
  const { level, hintsRemaining, elapsedSeconds } = raw;
  if (!isLevel(level)) return null;
  const puzzle = parsePuzzle(raw.puzzle, level);
  if (!puzzle) return null;
  const edges = listOf(raw.edges, puzzle.solution.length, isEdgeState);
  const hasCounts = isCount(hintsRemaining, HINTS_BY_LEVEL[level]) && isCount(elapsedSeconds, Number.MAX_SAFE_INTEGER);
  const isValid = edges !== null && hasCounts;
  return isValid ? { level, puzzle, edges, hintsRemaining, elapsedSeconds } : null;
}

export function savedSlitherlinkOf(state: GameState, elapsedSeconds: number): SavedSlitherlink | null {
  const { phase, level, puzzle, edges, hintsRemaining } = state;
  const isUnfinished = phase === GAME_PHASE.PLAYING && puzzle !== null;
  if (!isUnfinished) return null;
  return { level, puzzle, edges, hintsRemaining, elapsedSeconds };
}
