import { EDGE } from '@views/slitherlink/config/board';
import { SLITHERLINK_DIFFICULTY, SLITHERLINK_LEVEL } from '@views/slitherlink/config/difficulty';
import { HINTS_BY_LEVEL } from '@views/slitherlink/config/game';
import { parseSavedSlitherlink, savedSlitherlinkOf } from '@views/slitherlink/lib/savedGame';
import { getTopology } from '@views/slitherlink/lib/topology';
import { createInitialState } from '@views/slitherlink/model/reducer/gameReducer';
import type { SavedSlitherlink } from '@views/slitherlink/model/types/game';
import { describe, expect, it } from 'vitest';

const LEVEL = SLITHERLINK_LEVEL.EASY;
const SIZE = SLITHERLINK_DIFFICULTY[LEVEL].size;
const TOPOLOGY = getTopology(SIZE);
const EDGE_COUNT = TOPOLOGY.edgeVertices.length;

const VALID: SavedSlitherlink = {
  level: LEVEL,
  puzzle: {
    size: SIZE,
    clues: Array.from({ length: TOPOLOGY.cellCount }, (_, cell) => (cell % 2 === 0 ? 2 : null)),
    solution: Array.from({ length: EDGE_COUNT }, (_, edge) => (edge % 3 === 0 ? EDGE.LINE : EDGE.CROSS)),
  },
  edges: Array.from({ length: EDGE_COUNT }, () => EDGE.UNKNOWN),
  hintsRemaining: HINTS_BY_LEVEL[LEVEL],
  elapsedSeconds: 42,
};

const roundTrip = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

describe('저장한 슬리더링크 읽기', () => {
  it('저장한 그대로 읽는다', () => {
    expect(parseSavedSlitherlink(roundTrip(VALID))).toEqual(VALID);
  });

  it.each([
    ['단계가 없는 값', { ...VALID, level: 'expert' }],
    ['단계와 크기가 다른 퍼즐', { ...VALID, puzzle: { ...VALID.puzzle, size: SIZE + 1 } }],
    ['길이가 다른 선 목록', { ...VALID, edges: VALID.edges.slice(1) }],
    ['범위를 벗어난 단서', { ...VALID, puzzle: { ...VALID.puzzle, clues: [4, ...VALID.puzzle.clues.slice(1)] } }],
    ['힌트가 상한보다 많음', { ...VALID, hintsRemaining: HINTS_BY_LEVEL[LEVEL] + 1 }],
    ['음수 시간', { ...VALID, elapsedSeconds: -1 }],
    ['객체가 아닌 값', 'broken'],
  ])('%s은 버린다', (_, raw) => {
    expect(parseSavedSlitherlink(roundTrip(raw))).toBeNull();
  });

  it('하고 있는 판이 아니면 저장하지 않는다', () => {
    expect(savedSlitherlinkOf(createInitialState(LEVEL), 0)).toBeNull();
  });
});
