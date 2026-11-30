import { SIDE } from '@views/gostop/config/game';
import { hasCaptured, isPeekCompact } from '@views/gostop/lib/capturedPeek';
import { describe, expect, it } from 'vitest';

describe('먹은 패 보기 버튼', () => {
  it('상대 쪽은 늘 작게, 내 쪽은 국진 스위치나 위험 칩 여럿으로 머리 줄이 붐빌 때만 작게 그린다', () => {
    expect(isPeekCompact(SIDE.COMPUTER, 0, false)).toBe(true);
    expect(isPeekCompact(SIDE.ME, 1, false)).toBe(false);
    expect(isPeekCompact(SIDE.ME, 0, true)).toBe(true);
    expect(isPeekCompact(SIDE.ME, 2, false)).toBe(true);
  });

  it('먹은 패가 한 장이라도 있어야 보인다', () => {
    expect(hasCaptured([])).toBe(false);
    expect(hasCaptured([3])).toBe(true);
  });
});
