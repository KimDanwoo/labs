import { CELL } from '@views/nonogram/config/board';
import { NONOGRAM_LEVEL } from '@views/nonogram/config/difficulty';
import { GAME_ACTION } from '@views/nonogram/config/game';
import { generateNonogram } from '@views/nonogram/lib/puzzleGenerator';
import { parseSavedNonogram, savedNonogramOf } from '@views/nonogram/lib/savedGame';
import { createInitialState, gameReducer } from '@views/nonogram/model/reducer/gameReducer';
import { describe, expect, it } from 'vitest';

import { seededRandom } from '@views/nonogram/lib/__tests__/seededRandom';

const playing = () =>
  gameReducer(createInitialState(NONOGRAM_LEVEL.EASY), {
    type: GAME_ACTION.LOADED,
    requestId: 1,
    puzzle: generateNonogram(NONOGRAM_LEVEL.EASY, seededRandom(1)),
  });

describe('savedGame', () => {
  it('저장한 판을 JSON으로 거쳐도 그대로 읽는다', () => {
    const state = gameReducer(playing(), { type: GAME_ACTION.MARK, cell: 4, mode: 'fill' });
    const saved = savedNonogramOf(state, 12);
    const parsed = parseSavedNonogram(JSON.parse(JSON.stringify(saved)));
    expect(parsed).toEqual(saved);
  });

  it('끌고 있는 동안에는 끌기 전 판을 저장한다', () => {
    const state = gameReducer(playing(), { type: GAME_ACTION.STROKE_BEGIN, cell: 0, mode: 'fill' });
    expect(savedNonogramOf(state, 0)?.cells[0]).toBe(CELL.BLANK);
  });

  it('크기가 맞지 않거나 모르는 값이 섞이면 버린다', () => {
    const saved = savedNonogramOf(playing(), 0);
    expect(parseSavedNonogram({ ...saved, level: NONOGRAM_LEVEL.HARD })).toBeNull();
    expect(parseSavedNonogram({ ...saved, cells: saved?.cells.map(() => 'painted') })).toBeNull();
    expect(parseSavedNonogram({ ...saved, hintsRemaining: 99 })).toBeNull();
    expect(parseSavedNonogram('nope')).toBeNull();
  });
});
