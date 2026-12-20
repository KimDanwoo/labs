import type { GAME_ACTION, GAME_PHASE, STROKE_AXIS } from '@views/nonogram/config/game';
import type { CellState, MarkMode, NonogramLevel, NonogramPuzzle } from '@views/nonogram/model/types/nonogram';

export type GamePhase = (typeof GAME_PHASE)[keyof typeof GAME_PHASE];
export type StrokeAxis = (typeof STROKE_AXIS)[keyof typeof STROKE_AXIS];

export interface CellChange {
  cell: number;
  from: CellState;
  to: CellState;
}

export type HistoryEntry = readonly CellChange[];

export interface Stroke {
  start: number;
  from: CellState;
  to: CellState;
  axis: StrokeAxis | null;
  base: readonly CellState[];
}

export interface GameState {
  phase: GamePhase;
  level: NonogramLevel;
  requestId: number;
  puzzle: NonogramPuzzle | null;
  cells: readonly CellState[];
  past: readonly HistoryEntry[];
  future: readonly HistoryEntry[];
  hintsRemaining: number;
  lastHintCell: number | null;
  mode: MarkMode;
  stroke: Stroke | null;
  startSeconds: number;
}

export interface SavedNonogram {
  level: NonogramLevel;
  puzzle: NonogramPuzzle;
  cells: readonly CellState[];
  hintsRemaining: number;
  elapsedSeconds: number;
}

export type LifecycleAction =
  | { type: typeof GAME_ACTION.GENERATE; level: NonogramLevel }
  | { type: typeof GAME_ACTION.LOADED; requestId: number; puzzle: NonogramPuzzle }
  | { type: typeof GAME_ACTION.RESTORE; saved: SavedNonogram }
  | { type: typeof GAME_ACTION.SET_MODE; mode: MarkMode };

export type PlayAction =
  | { type: typeof GAME_ACTION.MARK; cell: number; mode: MarkMode }
  | { type: typeof GAME_ACTION.STROKE_BEGIN; cell: number; mode: MarkMode }
  | { type: typeof GAME_ACTION.STROKE_TO; cell: number }
  | { type: typeof GAME_ACTION.STROKE_END }
  | { type: typeof GAME_ACTION.STROKE_CANCEL }
  | { type: typeof GAME_ACTION.UNDO }
  | { type: typeof GAME_ACTION.REDO }
  | { type: typeof GAME_ACTION.HINT; roll: number };

export type GameAction = LifecycleAction | PlayAction;
