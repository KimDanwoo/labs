import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { headingOf, nearestLights } from '@views/drive/lib/engine/game/localLightsRules';

const AREA = { x: 0, z: 0, radius: 20 };

describe('nearestLights', () => {
  it('keeps the nearest lights within the limit, nearest first', () => {
    const spots = [
      { x: 10, z: 0, radius: 5 },
      { x: 2, z: 0, radius: 5 },
      { x: 0, z: 6, radius: 5 },
    ];
    assert.deepEqual(
      nearestLights(spots, AREA, 2).map(({ index }) => index),
      [1, 2],
    );
  });

  it('drops lights whose pool cannot reach the visible area', () => {
    const spots = [
      { x: 26, z: 0, radius: 5 },
      { x: 24, z: 0, radius: 5 },
    ];
    assert.deepEqual(
      nearestLights(spots, AREA, 8).map(({ index }) => index),
      [1],
    );
  });

  it('fades a light in as its pool enters the area', () => {
    const [inside, entering] = nearestLights(
      [
        { x: 5, z: 0, radius: 4 },
        { x: 22, z: 0, radius: 4 },
      ],
      AREA,
      8,
    );
    assert.equal(inside?.weight, 1);
    assert.equal(entering?.weight, 0.5);
  });

  it('returns nothing for a zero limit', () => {
    assert.deepEqual(nearestLights([{ x: 0, z: 0, radius: 1 }], AREA, 0), []);
  });
});

describe('headingOf', () => {
  it('points along +x for an unrotated car', () => {
    const heading = headingOf({ x: 0, y: 0, z: 0, w: 1 }, 0);
    assert.ok(Math.abs(heading.x - 1) < 1e-9);
    assert.ok(Math.abs(heading.z) < 1e-9);
  });

  it('turns toward -z when steering left on an unrotated car', () => {
    const heading = headingOf({ x: 0, y: 0, z: 0, w: 1 }, 0.3);
    assert.ok(heading.z < 0);
    assert.ok(Math.abs(Math.hypot(heading.x, heading.z) - 1) < 1e-9);
  });

  it('follows the yaw of the car', () => {
    const half = Math.PI / 4;
    const heading = headingOf({ x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) }, 0);
    assert.ok(Math.abs(heading.x) < 1e-9);
    assert.ok(Math.abs(heading.z + 1) < 1e-9);
  });
});
