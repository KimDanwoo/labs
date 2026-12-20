import { CELL, MARK_MODE } from '@views/nonogram/config/board';
import { STROKE_AXIS } from '@views/nonogram/config/game';
import { cellsAlong, lockAxis, markedState, paintCells } from '@views/nonogram/lib/stroke';
import { describe, expect, it } from 'vitest';

describe('stroke', () => {
  it('같은 표시를 다시 누르면 지우고, 다른 칸은 그 표시로 바꾼다', () => {
    expect(markedState(CELL.BLANK, MARK_MODE.FILL)).toBe(CELL.FILLED);
    expect(markedState(CELL.FILLED, MARK_MODE.FILL)).toBe(CELL.BLANK);
    expect(markedState(CELL.CROSSED, MARK_MODE.FILL)).toBe(CELL.FILLED);
    expect(markedState(CELL.FILLED, MARK_MODE.CROSS)).toBe(CELL.CROSSED);
  });

  it('더 많이 움직인 방향으로 줄을 고정한다', () => {
    expect(lockAxis(0, 2, 5)).toBe(STROKE_AXIS.ROW);
    expect(lockAxis(0, 11, 5)).toBe(STROKE_AXIS.COL);
  });

  it('고정한 줄을 따라 시작 칸부터 끝 칸까지 고른다', () => {
    expect(cellsAlong(7, 9, STROKE_AXIS.ROW, 5)).toEqual([7, 8, 9]);
    expect(cellsAlong(7, 5, STROKE_AXIS.ROW, 5)).toEqual([7, 6, 5]);
    expect(cellsAlong(7, 23, STROKE_AXIS.COL, 5)).toEqual([7, 12, 17, 22]);
    expect(cellsAlong(7, 14, STROKE_AXIS.ROW, 5)).toEqual([7, 8, 9]);
  });

  it('시작 칸과 같은 상태인 칸만 칠한다', () => {
    const base = [CELL.BLANK, CELL.CROSSED, CELL.BLANK];
    expect(paintCells(base, [0, 1, 2], CELL.BLANK, CELL.FILLED)).toEqual([CELL.FILLED, CELL.CROSSED, CELL.FILLED]);
  });
});
