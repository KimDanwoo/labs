import { CHOICE_SOURCE } from '@views/gostop/config/game';
import { monthOf } from '@views/gostop/lib/cards';
import { isBuriedAt, peekChipOf, stackMarkIds } from '@views/gostop/lib/stackMarks';
import { describe, expect, it } from 'vitest';

const NONE: ReadonlySet<number> = new Set();
const IDS = Array.from({ length: 48 }, (_, id) => id);

describe('겹친 바닥 패 표시', () => {
  it('맨 위 패를 뺀 밑장들을 깔린 순서대로 표시한다', () => {
    expect(stackMarkIds([20], NONE, null)).toEqual([]);
    expect(stackMarkIds([1, 2], NONE, null)).toEqual([1]);
    expect(stackMarkIds([20, 22, 21], NONE, null)).toEqual([20, 22]);
  });

  it('모이거나 고르기로 들린 더미는 패가 다 보이므로 표시하지 않는다', () => {
    expect(stackMarkIds([1, 2], new Set([2]), null)).toEqual([]);
    const choice = { source: CHOICE_SOURCE.PLAYED, card: 0, options: [1, 2] };
    expect(stackMarkIds([1, 2], NONE, choice)).toEqual([]);
    expect(stackMarkIds([20, 21], NONE, choice)).toEqual([20]);
  });

  it('맨 위 패가 아닌 쉬고 있는 더미의 패만 밑장으로 본다', () => {
    expect(isBuriedAt(0, 1)).toBe(false);
    expect(isBuriedAt(0, 2)).toBe(true);
    expect(isBuriedAt(1, 2)).toBe(false);
    expect(isBuriedAt(1, 3)).toBe(true);
    expect(isBuriedAt(0, 4)).toBe(false);
  });

  it('뻑 더미에 네 번째 패가 내려앉아 다 가져가는 순간에는 표시하지 않는다', () => {
    expect(stackMarkIds([20, 22, 21, 23], NONE, null)).toEqual([]);
  });

  it('광은 도장으로, 나머지는 한 글자 표시로 종류를 알린다', () => {
    expect(peekChipOf(0)).toBeNull();
    expect(peekChipOf(44)).toBeNull();
    expect(peekChipOf(1)?.text).toBe('홍');
    expect(peekChipOf(21)?.text).toBe('청');
    expect(peekChipOf(13)?.text).toBe('초');
    expect(peekChipOf(46)?.text).toBe('띠');
    expect(peekChipOf(4)?.text).toBe('열');
    expect(peekChipOf(41)?.text).toBe('×2');
    expect(peekChipOf(2)?.text).toBe('피');
  });

  it('같은 달 안에서 패마다 표시가 달라 밑장을 구별할 수 있다', () => {
    const months = Array.from({ length: 12 }, (_, index) => IDS.filter((id) => monthOf(id) === index + 1));
    months.forEach((ids) => {
      const looks = ids.map((id) => peekChipOf(id)?.text ?? 'seal');
      const distinct = new Set(looks);
      const plainPiCount = looks.filter((look) => look === '피').length;
      expect(distinct.size).toBe(ids.length - Math.max(0, plainPiCount - 1));
    });
  });
});
