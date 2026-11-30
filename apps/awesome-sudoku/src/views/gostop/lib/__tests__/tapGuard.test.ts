import { guardUntil, isGuarded } from '@views/gostop/lib/tapGuard';
import { describe, expect, it } from 'vitest';

describe('창을 닫은 직후 입력 막기', () => {
  it('막는 시간 안의 입력만 막는다', () => {
    const until = guardUntil(1000, 500);
    expect(until).toBe(1500);
    expect(isGuarded(1200, until)).toBe(true);
    expect(isGuarded(1500, until)).toBe(false);
    expect(isGuarded(0, 0)).toBe(false);
  });
});
