import { CHOICE_SOURCE } from '@views/gostop/config/game';
import {
  isPeekableStack,
  isPeekToggleTarget,
  openPeekMonth,
  peekAnchorOf,
  peekBoardKey,
  peekCardOffset,
  peekCardsLabel,
  peekToggleLabel,
} from '@views/gostop/lib/stackPeek';
import { cardLabel } from '@views/gostop/lib/view';
import { describe, expect, it } from 'vitest';

const NONE: ReadonlySet<number> = new Set();
const CHOICE = { source: CHOICE_SOURCE.PLAYED, card: 0, options: [1, 2] };
const BOARD = { floor: [1, 2, 20], myHand: [30, 31], rivalHandCount: 5 };

describe('겹친 바닥 패 펼쳐 보기', () => {
  it('쉬고 있는 2~3장 더미만 펼칠 수 있다', () => {
    expect(isPeekableStack([20], NONE, null)).toBe(false);
    expect(isPeekableStack([20, 21], NONE, null)).toBe(true);
    expect(isPeekableStack([20, 21, 22], NONE, null)).toBe(true);
    expect(isPeekableStack([20, 21, 22, 23], NONE, null)).toBe(false);
    expect(isPeekableStack([20, 21], new Set([21]), null)).toBe(false);
  });

  it('바닥 2장 고르기 중에는 어느 더미도 펼칠 수 없다', () => {
    expect(isPeekableStack([20, 21], NONE, CHOICE)).toBe(false);
    expect(isPeekableStack([1, 2], NONE, CHOICE)).toBe(false);
  });

  it('바닥·손패가 그대로일 때만 펼친 더미가 열려 있다', () => {
    const boardKey = peekBoardKey(BOARD);
    const peeked = { month: 5, ids: [20, 21], boardKey };
    expect(openPeekMonth(null, boardKey, false)).toBeNull();
    expect(openPeekMonth(peeked, boardKey, false)).toBe(5);
    expect(openPeekMonth(peeked, boardKey, true)).toBeNull();
    expect(openPeekMonth(peeked, peekBoardKey({ ...BOARD, floor: [1, 2, 20, 33] }), false)).toBeNull();
    expect(openPeekMonth(peeked, peekBoardKey({ ...BOARD, myHand: [30] }), false)).toBeNull();
    expect(openPeekMonth(peeked, peekBoardKey({ ...BOARD, rivalHandCount: 4 }), false)).toBeNull();
  });

  it('판 가장자리 쪽으로 붙어 펼친다', () => {
    expect(peekAnchorOf(1)).toEqual({ row: 'top', side: 'start' });
    expect(peekAnchorOf(6)).toEqual({ row: 'top', side: 'end' });
    expect(peekAnchorOf(9)).toEqual({ row: 'bottom', side: 'start' });
    expect(peekAnchorOf(10)).toEqual({ row: 'bottom', side: 'end' });
    expect(peekAnchorOf(undefined)).toEqual({ row: 'top', side: 'start' });
  });

  it('버튼 이름과 펼친 패 이름을 읽어 준다', () => {
    expect(peekToggleLabel(1, 2)).toBe('1월 더미 2장 펼쳐 보기');
    expect(peekCardsLabel(1, [0, 1])).toBe(`1월 겹친 패: ${cardLabel(0)}, ${cardLabel(1)}`);
  });

  it('접힐 때 패가 가운데로 모이도록 자리별 거리를 준다', () => {
    expect([0, 1].map((index) => peekCardOffset(index, 2))).toEqual([0.5, -0.5]);
    expect([0, 1, 2].map((index) => peekCardOffset(index, 3))).toEqual([1, 0, -1]);
  });

  it('펼쳐 보기 버튼 안에서 누른 것만 바깥 누름에서 뺀다', () => {
    const toggle = document.createElement('button');
    toggle.setAttribute('data-peek-toggle', '');
    const inner = document.createElement('span');
    toggle.append(inner);
    expect(isPeekToggleTarget(toggle)).toBe(true);
    expect(isPeekToggleTarget(inner)).toBe(true);
    expect(isPeekToggleTarget(document.createElement('div'))).toBe(false);
    expect(isPeekToggleTarget(null)).toBe(false);
  });
});
