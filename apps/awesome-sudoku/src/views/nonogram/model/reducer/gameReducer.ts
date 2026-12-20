import { CELL, MARK_MODE } from '@views/nonogram/config/board';
import { GAME_ACTION, GAME_PHASE, HINTS_BY_LEVEL, STROKE_FOLLOW_UP_ACTIONS } from '@views/nonogram/config/game';
import { pickHint } from '@views/nonogram/lib/hint';
import { applyBackward, applyForward, changesBetween } from '@views/nonogram/lib/history';
import { isSolved } from '@views/nonogram/lib/judgement';
import { cellsAlong, lockAxis, markedState, paintCells } from '@views/nonogram/lib/stroke';
import type {
  GameAction,
  GameState,
  HistoryEntry,
  LifecycleAction,
  PlayAction,
  SavedNonogram,
} from '@views/nonogram/model/types/game';
import type { CellState, MarkMode, NonogramLevel, NonogramPuzzle } from '@views/nonogram/model/types/nonogram';

type LoadedAction = Extract<LifecycleAction, { type: typeof GAME_ACTION.LOADED }>;

interface Settled {
  cells: readonly CellState[];
  past: readonly HistoryEntry[];
  future: readonly HistoryEntry[];
}

export const createInitialState = (level: NonogramLevel): GameState => ({
  phase: GAME_PHASE.GENERATING,
  level,
  requestId: 1,
  puzzle: null,
  cells: [],
  past: [],
  future: [],
  hintsRemaining: HINTS_BY_LEVEL[level],
  lastHintCell: null,
  mode: MARK_MODE.FILL,
  stroke: null,
  startSeconds: 0,
});

const settle = (state: GameState, puzzle: NonogramPuzzle, next: Settled): GameState => ({
  ...state,
  ...next,
  phase: isSolved(next.cells, puzzle.solution) ? GAME_PHASE.SOLVED : GAME_PHASE.PLAYING,
  lastHintCell: null,
  stroke: null,
});

const commitEntry = (state: GameState, puzzle: NonogramPuzzle, cells: readonly CellState[], entry: HistoryEntry) => {
  if (entry.length === 0) return { ...state, cells, stroke: null };
  return settle(state, puzzle, { cells, past: [...state.past, entry], future: [] });
};

const startGenerating = (state: GameState, level: NonogramLevel): GameState => ({
  ...state,
  phase: GAME_PHASE.GENERATING,
  level,
  requestId: state.requestId + 1,
  stroke: null,
});

const loadPuzzle = (state: GameState, { requestId, puzzle }: LoadedAction): GameState => {
  const isAwaited = state.phase === GAME_PHASE.GENERATING && requestId === state.requestId;
  if (!isAwaited) return state;
  return {
    ...createInitialState(state.level),
    phase: GAME_PHASE.PLAYING,
    requestId,
    mode: state.mode,
    puzzle,
    cells: puzzle.solution.map(() => CELL.BLANK),
  };
};

const restoreGame = (state: GameState, saved: SavedNonogram): GameState => {
  if (state.phase !== GAME_PHASE.GENERATING) return state;
  const { level, puzzle, cells, hintsRemaining, elapsedSeconds } = saved;
  const restored = {
    ...createInitialState(level),
    requestId: state.requestId + 1,
    puzzle,
    hintsRemaining,
    startSeconds: elapsedSeconds,
  };
  return settle(restored, puzzle, { cells, past: [], future: [] });
};

const mark = (state: GameState, puzzle: NonogramPuzzle, cell: number, mode: MarkMode): GameState => {
  const from = state.cells[cell];
  if (from === undefined) return state;
  const change = { cell, from, to: markedState(from, mode) };
  return commitEntry(state, puzzle, applyForward(state.cells, [change]), [change]);
};

const beginStroke = (state: GameState, cell: number, mode: MarkMode): GameState => {
  const from = state.cells[cell];
  if (from === undefined) return state;
  const to = markedState(from, mode);
  const stroke = { start: cell, from, to, axis: null, base: state.cells };
  return { ...state, cells: paintCells(state.cells, [cell], from, to), stroke, lastHintCell: null };
};

const strokeTo = (state: GameState, puzzle: NonogramPuzzle, cell: number): GameState => {
  const { stroke } = state;
  const isFirstCell = stroke === null || (stroke.axis === null && cell === stroke.start);
  if (isFirstCell) return state;
  const axis = stroke.axis ?? lockAxis(stroke.start, cell, puzzle.size);
  const targets = cellsAlong(stroke.start, cell, axis, puzzle.size);
  return { ...state, cells: paintCells(stroke.base, targets, stroke.from, stroke.to), stroke: { ...stroke, axis } };
};

const endStroke = (state: GameState, puzzle: NonogramPuzzle): GameState => {
  if (!state.stroke) return state;
  return commitEntry(state, puzzle, state.cells, changesBetween(state.stroke.base, state.cells));
};

const cancelStroke = (state: GameState): GameState =>
  state.stroke ? { ...state, cells: state.stroke.base, stroke: null } : state;

const undo = (state: GameState, puzzle: NonogramPuzzle): GameState => {
  const entry = state.past[state.past.length - 1];
  if (!entry) return state;
  return settle(state, puzzle, {
    cells: applyBackward(state.cells, entry),
    past: state.past.slice(0, -1),
    future: [...state.future, entry],
  });
};

const redo = (state: GameState, puzzle: NonogramPuzzle): GameState => {
  const entry = state.future[state.future.length - 1];
  if (!entry) return state;
  return settle(state, puzzle, {
    cells: applyForward(state.cells, entry),
    past: [...state.past, entry],
    future: state.future.slice(0, -1),
  });
};

const applyHint = (state: GameState, puzzle: NonogramPuzzle, roll: number): GameState => {
  if (state.hintsRemaining <= 0) return state;
  const change = pickHint(state.cells, puzzle.solution, roll);
  if (!change) return state;
  const settled = commitEntry(state, puzzle, applyForward(state.cells, [change]), [change]);
  return { ...settled, hintsRemaining: state.hintsRemaining - 1, lastHintCell: change.cell };
};

const playReducer = (state: GameState, puzzle: NonogramPuzzle, action: PlayAction): GameState => {
  switch (action.type) {
    case GAME_ACTION.MARK:
      return mark(state, puzzle, action.cell, action.mode);
    case GAME_ACTION.STROKE_BEGIN:
      return beginStroke(state, action.cell, action.mode);
    case GAME_ACTION.STROKE_TO:
      return strokeTo(state, puzzle, action.cell);
    case GAME_ACTION.STROKE_END:
      return endStroke(state, puzzle);
    case GAME_ACTION.STROKE_CANCEL:
      return cancelStroke(state);
    case GAME_ACTION.UNDO:
      return undo(state, puzzle);
    case GAME_ACTION.REDO:
      return redo(state, puzzle);
  }
  return applyHint(state, puzzle, action.roll);
};

const isBlockedByStroke = (state: GameState, action: PlayAction): boolean =>
  state.stroke !== null && !STROKE_FOLLOW_UP_ACTIONS.has(action.type);

export const gameReducer = (state: GameState, action: GameAction): GameState => {
  if (action.type === GAME_ACTION.GENERATE) return startGenerating(state, action.level);
  if (action.type === GAME_ACTION.LOADED) return loadPuzzle(state, action);
  if (action.type === GAME_ACTION.RESTORE) return restoreGame(state, action.saved);
  if (action.type === GAME_ACTION.SET_MODE) return { ...state, mode: action.mode };
  if (state.phase !== GAME_PHASE.PLAYING) return state;
  if (!state.puzzle) return state;
  if (isBlockedByStroke(state, action)) return state;
  return playReducer(state, state.puzzle, action);
};
