import { CELL, MARK_MODE } from '@views/nonogram/config/board';
import { NONOGRAM_LEVEL } from '@views/nonogram/config/difficulty';
import { GAME_ACTION, GAME_PHASE, HINTS_BY_LEVEL } from '@views/nonogram/config/game';
import { puzzleOf } from '@views/nonogram/lib/clues';
import { createInitialState, gameReducer } from '@views/nonogram/model/reducer/gameReducer';
import type { GameAction, GameState } from '@views/nonogram/model/types/game';
import type { MarkMode } from '@views/nonogram/model/types/nonogram';
import { describe, expect, it } from 'vitest';

const { BLANK, FILLED, CROSSED } = CELL;

const PUZZLE = puzzleOf(3, [true, true, true, false, true, false, false, true, false]);

const run = (state: GameState, ...actions: GameAction[]): GameState => actions.reduce(gameReducer, state);

const playing = (): GameState =>
  run(createInitialState(NONOGRAM_LEVEL.EASY), { type: GAME_ACTION.LOADED, requestId: 1, puzzle: PUZZLE });

const begin = (cell: number, mode: MarkMode = MARK_MODE.FILL): GameAction => ({
  type: GAME_ACTION.STROKE_BEGIN,
  cell,
  mode,
});
const to = (cell: number): GameAction => ({ type: GAME_ACTION.STROKE_TO, cell });
const mark = (cell: number, mode: MarkMode = MARK_MODE.FILL): GameAction => ({ type: GAME_ACTION.MARK, cell, mode });
const END: GameAction = { type: GAME_ACTION.STROKE_END };
const UNDO: GameAction = { type: GAME_ACTION.UNDO };
const REDO: GameAction = { type: GAME_ACTION.REDO };

const filled = (state: GameState): number[] => state.cells.flatMap((cell, index) => (cell === FILLED ? [index] : []));

describe('게임 수명', () => {
  it('퍼즐을 받으면 빈 판으로 시작한다', () => {
    const state = playing();
    expect(state.phase).toBe(GAME_PHASE.PLAYING);
    expect(state.cells).toEqual(Array.from({ length: 9 }, () => BLANK));
  });

  it('기다리던 요청이 아닌 퍼즐은 버린다', () => {
    const state = run(createInitialState(NONOGRAM_LEVEL.EASY), {
      type: GAME_ACTION.LOADED,
      requestId: 9,
      puzzle: PUZZLE,
    });
    expect(state.phase).toBe(GAME_PHASE.GENERATING);
  });

  it('이어 하기를 먼저 받으면 뒤늦게 만든 새 퍼즐은 무시한다', () => {
    const cells = [FILLED, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK];
    const saved = { level: NONOGRAM_LEVEL.EASY, puzzle: PUZZLE, cells, hintsRemaining: 1, elapsedSeconds: 42 };
    const state = run(
      createInitialState(NONOGRAM_LEVEL.EASY),
      { type: GAME_ACTION.RESTORE, saved },
      {
        type: GAME_ACTION.LOADED,
        requestId: 1,
        puzzle: puzzleOf(
          3,
          Array.from({ length: 9 }, () => true),
        ),
      },
    );
    expect(state.cells).toEqual(cells);
    expect(state.startSeconds).toBe(42);
    expect(state.hintsRemaining).toBe(1);
  });
});

describe('칠하기', () => {
  it('누르면 칠하고 다시 누르면 지운다', () => {
    expect(filled(run(playing(), mark(0)))).toEqual([0]);
    expect(filled(run(playing(), mark(0), mark(0)))).toEqual([]);
  });

  it('끌면 처음 정한 줄을 따라 칠하고 한 번에 되돌린다', () => {
    const state = run(playing(), begin(0), to(1), to(5), to(2), END);
    expect(filled(state)).toEqual([0, 1, 2]);
    expect(filled(run(state, UNDO))).toEqual([]);
    expect(filled(run(state, UNDO, REDO))).toEqual([0, 1, 2]);
  });

  it('칠한 칸에서 끌기 시작하면 칠한 칸만 지운다', () => {
    const state = run(playing(), mark(0), mark(2), mark(1, MARK_MODE.CROSS), begin(0), to(2), END);
    expect(state.cells.slice(0, 3)).toEqual([BLANK, CROSSED, BLANK]);
  });

  it('끌기를 취소하면 시작 전으로 돌아간다', () => {
    const state = run(playing(), begin(0), to(2), { type: GAME_ACTION.STROKE_CANCEL });
    expect(filled(state)).toEqual([]);
    expect(state.past).toHaveLength(0);
  });

  it('칠한 칸이 정답과 같으면 X가 남아 있어도 끝난다', () => {
    const state = run(playing(), begin(0), to(2), END, mark(3, MARK_MODE.CROSS), mark(4), mark(7));
    expect(state.phase).toBe(GAME_PHASE.SOLVED);
  });
});

describe('힌트', () => {
  it('잘못 칠한 칸을 먼저 X로 고친다', () => {
    const state = run(playing(), mark(3), { type: GAME_ACTION.HINT, roll: 0.5 });
    expect(state.cells[3]).toBe(CROSSED);
    expect(state.lastHintCell).toBe(3);
    expect(state.hintsRemaining).toBe(HINTS_BY_LEVEL[NONOGRAM_LEVEL.EASY] - 1);
  });

  it('힌트를 다 쓰면 더 바꾸지 않는다', () => {
    const hints = Array.from({ length: HINTS_BY_LEVEL[NONOGRAM_LEVEL.EASY] + 1 }, (): GameAction => ({
      type: GAME_ACTION.HINT,
      roll: 0,
    }));
    const state = run(playing(), ...hints);
    expect(state.hintsRemaining).toBe(0);
    expect(state.past).toHaveLength(HINTS_BY_LEVEL[NONOGRAM_LEVEL.EASY]);
  });
});
