import { SAVED_GAME_KEY } from '@shared/config/accountStorage';
import { useElapsedSeconds } from '@shared/lib/useElapsedSeconds';
import { useNewGameConfirm, type NewGameConfirm } from '@shared/lib/useNewGameConfirm';
import { useSavedGame } from '@shared/lib/useSavedGame';
import { CELL } from '@views/nonogram/config/board';
import { NONOGRAM_DIFFICULTY } from '@views/nonogram/config/difficulty';
import { GAME_ACTION, GAME_PHASE, INITIAL_LEVEL } from '@views/nonogram/config/game';
import { generateNonogram } from '@views/nonogram/lib/puzzleGenerator';
import { parseSavedNonogram, savedNonogramOf } from '@views/nonogram/lib/savedGame';
import { createInitialState, gameReducer } from '@views/nonogram/model/reducer/gameReducer';
import type { SavedNonogram } from '@views/nonogram/model/types/game';
import type { CellState, MarkMode, NonogramLevel, NonogramPuzzle } from '@views/nonogram/model/types/nonogram';
import { useCallback, useEffect, useMemo, useReducer } from 'react';

export interface NonogramGame {
  level: NonogramLevel;
  boardSize: number;
  puzzle: NonogramPuzzle | null;
  cells: readonly CellState[];
  mode: MarkMode;
  lastHintCell: number | null;
  hintsRemaining: number;
  isPlaying: boolean;
  isSolved: boolean;
  canUndo: boolean;
  canRedo: boolean;
  canHint: boolean;
  confirm: NewGameConfirm<NonogramLevel>;
  setMode: (mode: MarkMode) => void;
  mark: (cell: number, mode: MarkMode) => void;
  beginStroke: (cell: number, mode: MarkMode) => void;
  strokeTo: (cell: number) => void;
  endStroke: () => void;
  cancelStroke: () => void;
  undo: () => void;
  redo: () => void;
  takeHint: () => void;
  startGame: (level: NonogramLevel) => void;
}

export interface NonogramSession {
  game: NonogramGame;
  elapsedSeconds: number;
}

export const useNonogramGame = (): NonogramSession => {
  const [state, dispatch] = useReducer(gameReducer, INITIAL_LEVEL, createInitialState);
  const { phase, level, requestId } = state;

  const restore = useCallback((saved: SavedNonogram) => dispatch({ type: GAME_ACTION.RESTORE, saved }), []);
  const isPlaying = phase === GAME_PHASE.PLAYING;
  const elapsedSeconds = useElapsedSeconds(isPlaying, state.puzzle, state.startSeconds);
  const snapshot = useMemo(() => savedNonogramOf(state, elapsedSeconds), [state, elapsedSeconds]);
  useSavedGame({ key: SAVED_GAME_KEY.NONOGRAM, parse: parseSavedNonogram, restore, snapshot });

  useEffect(() => {
    if (phase !== GAME_PHASE.GENERATING) return;
    dispatch({ type: GAME_ACTION.LOADED, requestId, puzzle: generateNonogram(level) });
  }, [phase, level, requestId]);

  const isInProgress = isPlaying && state.cells.some((cell) => cell !== CELL.BLANK);
  const startGame = useCallback((target: NonogramLevel) => dispatch({ type: GAME_ACTION.GENERATE, level: target }), []);
  const confirm = useNewGameConfirm(isInProgress, level, startGame);

  const actions = useMemo(
    () => ({
      setMode: (mode: MarkMode) => dispatch({ type: GAME_ACTION.SET_MODE, mode }),
      mark: (cell: number, mode: MarkMode) => dispatch({ type: GAME_ACTION.MARK, cell, mode }),
      beginStroke: (cell: number, mode: MarkMode) => dispatch({ type: GAME_ACTION.STROKE_BEGIN, cell, mode }),
      strokeTo: (cell: number) => dispatch({ type: GAME_ACTION.STROKE_TO, cell }),
      endStroke: () => dispatch({ type: GAME_ACTION.STROKE_END }),
      cancelStroke: () => dispatch({ type: GAME_ACTION.STROKE_CANCEL }),
      undo: () => dispatch({ type: GAME_ACTION.UNDO }),
      redo: () => dispatch({ type: GAME_ACTION.REDO }),
      takeHint: () => dispatch({ type: GAME_ACTION.HINT, roll: Math.random() }),
    }),
    [],
  );

  const game = useMemo(
    () => ({
      ...actions,
      level,
      boardSize: state.puzzle?.size ?? NONOGRAM_DIFFICULTY[level].size,
      puzzle: state.puzzle,
      cells: state.cells,
      mode: state.mode,
      lastHintCell: state.lastHintCell,
      hintsRemaining: state.hintsRemaining,
      isPlaying,
      isSolved: phase === GAME_PHASE.SOLVED,
      canUndo: isPlaying && state.past.length > 0,
      canRedo: isPlaying && state.future.length > 0,
      canHint: isPlaying && state.hintsRemaining > 0,
      confirm,
      startGame,
    }),
    [actions, state, level, phase, isPlaying, confirm, startGame],
  );

  return { game, elapsedSeconds };
};
