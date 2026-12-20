import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  APPROACH_DISTANCE,
  CROWD_RADIUS,
  crowdedPoints,
  NEAR_DISTANCE,
  nearestVisiblePoint,
  needsRetest,
  type PointState,
} from '@views/drive/lib/engine/game/pointProximity';

class LinePosition {
  constructor(readonly x: number) {}

  distanceTo(other: LinePosition): number {
    return Math.abs(this.x - other.x);
  }
}

interface TestPoint {
  name: string;
  position: LinePosition;
  state: PointState;
  reach?: number;
}

const point = (name: string, x: number, state: PointState = 'concealed'): TestPoint => ({
  name,
  position: new LinePosition(x),
  state,
});

describe('needsRetest', () => {
  it('0.2 넘게 움직였거나 다시 검사를 요청했을 때만', () => {
    assert.equal(needsRetest(0.2, false), false);
    assert.equal(needsRetest(0.21, false), true);
    assert.equal(needsRetest(0, true), true);
    assert.equal(needsRetest(Number.NaN, false), true);
  });
});

describe('nearestVisiblePoint', () => {
  const player = new LinePosition(0);

  it('라벨이 열리는 반경이 Enter가 닿는 반경보다 넓다', () => {
    assert.ok(APPROACH_DISTANCE > NEAR_DISTANCE);
  });

  it('다가가는 반경 안에서 가장 가까운 점을 고르고, 가까워야 닿는다', () => {
    const items = [point('far', APPROACH_DISTANCE), point('approach', 4), point('other', -5)];
    const approach = nearestVisiblePoint(items, player);
    assert.equal(approach?.item.name, 'approach');
    assert.equal(approach?.isInRange, false);
  });

  it('닿는 반경 안이면 isInRange', () => {
    assert.equal(nearestVisiblePoint([point('edge', NEAR_DISTANCE)], player)?.isInRange, false);
    const inside = nearestVisiblePoint([point('edge', NEAR_DISTANCE), point('inside', 2.49)], player);
    assert.equal(inside?.item.name, 'inside');
    assert.equal(inside?.isInRange, true);
  });

  it('막혀서 더 다가갈 수 없는 점은 제 반경으로 닿는다', () => {
    const blocked = { ...point('board', 2.9), reach: 3.4 };
    assert.equal(nearestVisiblePoint([blocked], player)?.isInRange, true);
    assert.equal(nearestVisiblePoint([point('plain', 2.9)], player)?.isInRange, false);
  });

  it('숨겨진 점은 더 가까워도 건너뛴다', () => {
    const approach = nearestVisiblePoint([point('hidden', 0.1, 'hidden'), point('shown', 2)], player);
    assert.equal(approach?.item.name, 'shown');
  });

  it('반경 안에 보이는 점이 없으면 null', () => {
    assert.equal(nearestVisiblePoint([point('hidden', 0, 'hidden'), point('far', APPROACH_DISTANCE)], player), null);
  });
});

describe('crowdedPoints', () => {
  it('붙어 있는 점들 가운데 가까운 하나만 남긴다', () => {
    const near = point('near', 2);
    const sibling = point('sibling', 2 + CROWD_RADIUS / 2);
    const far = point('far', 2 + CROWD_RADIUS * 3);
    const hidden = point('hidden', 1, 'hidden');
    const crowded = crowdedPoints([near, sibling, far, hidden], new LinePosition(0));
    assert.deepEqual(
      [...crowded].map(({ name }) => name),
      ['sibling'],
    );
  });
});
