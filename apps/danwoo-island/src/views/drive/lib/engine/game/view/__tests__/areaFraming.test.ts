import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { calmAt, frameAreas, portraitSideShare } from '@views/drive/lib/engine/game/view/areaFraming';
import { FRAMING, SCREEN_RIGHT, SCREEN_UP } from '@views/drive/lib/engine/game/view/viewConfig';

const TOLERANCE = 1e-9;
const AREA = { x: 10, z: 0, radius: 10 };

describe('구역 구도', () => {
  it('구역 밖에서는 시점을 당기지 않는다', () => {
    assert.deepEqual(frameAreas({ x: -5, z: 0 }, [AREA]), { x: 0, z: 0, amount: 0 });
    assert.deepEqual(frameAreas({ x: 10, z: 0 }, []), { x: 0, z: 0, amount: 0 });
  });

  it('구역 안쪽에서는 중심 쪽으로 한도만큼만 당기고 화면 위쪽으로 올린다', () => {
    const frame = frameAreas({ x: 6, z: 0 }, [AREA]);
    assert.equal(frame.amount, 1);
    assert.ok(Math.abs(frame.x - (4 * FRAMING.pull + SCREEN_UP[0] * FRAMING.rise)) < TOLERANCE);
    assert.ok(Math.abs(frame.z - SCREEN_UP[1] * FRAMING.rise) < TOLERANCE);
    const wide = frameAreas({ x: 0, z: 0 }, [{ x: 30, z: 0, radius: 100 }]);
    assert.ok(Math.abs(wide.x - (FRAMING.maxPull + SCREEN_UP[0] * FRAMING.rise)) < TOLERANCE);
  });

  it('경계에서 안쪽으로 갈수록 끊김 없이 커진다', () => {
    const amounts = [0.5, 1.5, 2.5, 3.5].map((x) => frameAreas({ x, z: 0 }, [AREA]).amount);
    assert.deepEqual(
      amounts,
      [...amounts].sort((a, b) => a - b),
    );
    assert.ok((amounts[0] ?? 1) < 0.1);
  });

  it('빠르게 지나갈 때는 당기지 않는다', () => {
    assert.equal(calmAt(0), 1);
    assert.equal(calmAt(FRAMING.calmSpeed.max), 0);
    assert.equal(frameAreas({ x: 10, z: 0 }, [AREA], { calm: 0 }).amount, 0);
  });

  it('가로가 좁은 세로 화면에서는 옆으로 당기지 않고 위아래 구도만 남긴다', () => {
    const car = { x: 6, z: 0 };
    const wide = frameAreas(car, [AREA], { sideShare: portraitSideShare(1.6) });
    assert.deepEqual(wide, frameAreas(car, [AREA]));
    const narrow = frameAreas(car, [AREA], { sideShare: 0 });
    const side = narrow.x * SCREEN_RIGHT[0] + narrow.z * SCREEN_RIGHT[1];
    const up = (frame: { x: number; z: number }): number => frame.x * SCREEN_UP[0] + frame.z * SCREEN_UP[1];
    assert.ok(Math.abs(side) < TOLERANCE);
    assert.ok(Math.abs(up(narrow) - up(wide)) < TOLERANCE);
    assert.ok(portraitSideShare(0.5) < portraitSideShare(0.9));
  });
});
