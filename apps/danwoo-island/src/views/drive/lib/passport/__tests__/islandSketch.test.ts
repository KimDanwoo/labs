import assert from 'node:assert/strict';
import { test } from 'node:test';

import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { islandSketch } from '@views/drive/lib/passport/islandSketch';

test('도장 찍는 곳마다 섬 그림 위에 자리가 하나씩 있다', () => {
  const { spots } = islandSketch();
  assert.deepEqual(
    spots.map(({ name }) => name),
    STAMP_PLACES.map(({ respawnName }) => respawnName),
  );
});

test('모든 자리가 섬 그림 테두리 안에 들어간다', () => {
  const { viewBox, spots } = islandSketch();
  const [left = 0, top = 0, width = 0, height = 0] = viewBox.split(' ').map(Number);
  for (const { name, x, y } of spots) {
    assert.ok(x > left && x < left + width, name);
    assert.ok(y > top && y < top + height, name);
  }
});
