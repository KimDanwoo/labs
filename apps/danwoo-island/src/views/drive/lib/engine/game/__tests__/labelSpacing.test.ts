import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { chipBeside, isOnScreen } from '@views/drive/lib/engine/game/labelSpacing';

describe('isOnScreen', () => {
  it('화면 왼쪽 밖으로 걸친 이름표는 화면 밖으로 본다', () => {
    assert.equal(isOnScreen({ left: -30, right: 70, top: 90, bottom: 110 }, 390, 844), false);
  });

  it('화면 안의 이름표는 그대로 보인다', () => {
    assert.equal(isOnScreen({ left: 150, right: 250, top: 90, bottom: 110 }, 390, 844), true);
  });
});

describe('chipBeside', () => {
  const label = { left: 100, right: 200, top: 90, bottom: 110 };

  it('이름표에 걸친 화살표 칩을 가까운 옆으로 비킨다', () => {
    const x = chipBeside({ x: 190, y: 100, radius: 22 }, [label], 390);
    assert.ok(x - 22 >= label.right);
  });

  it('화면 밖으로 나가면 반대쪽으로 비킨다', () => {
    const x = chipBeside({ x: 190, y: 100, radius: 22 }, [label], 230);
    assert.ok(x + 22 <= label.left);
  });

  it('겹치지 않으면 그대로 둔다', () => {
    assert.equal(chipBeside({ x: 300, y: 100, radius: 22 }, [label], 390), 300);
  });
});
