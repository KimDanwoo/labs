import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type ScreenBox, spreadBoxes } from '@views/drive/lib/engine/game/mapSpread';

const box = (x: number, y: number): ScreenBox => ({ x, y, left: 14, right: 14, height: 28 });

describe('spreadBoxes', () => {
  it('겹친 핀을 겹치지 않을 만큼 벌리고 떨어진 핀은 그대로 둔다', () => {
    const a = box(100, 100);
    const b = box(110, 104);
    const far = box(400, 400);
    spreadBoxes([a, b, far]);
    const isApartX = Math.abs(a.x - b.x) >= 28;
    const isApartY = Math.abs(a.y - b.y) >= 28;
    assert.ok(isApartX || isApartY);
    assert.deepEqual([far.x, far.y], [400, 400]);
  });

  it('고정된 상자(차)는 그대로 두고 핀만 밀어낸다', () => {
    const car: ScreenBox = { ...box(200, 200), isFixed: true };
    const pin = box(205, 202);
    spreadBoxes([car, pin]);
    assert.deepEqual([car.x, car.y], [200, 200]);
    const isApartX = Math.abs(car.x - pin.x) >= 28;
    const isApartY = Math.abs(car.y - pin.y) >= 28;
    assert.ok(isApartX || isApartY);
  });
});
