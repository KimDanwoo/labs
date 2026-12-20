import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ISLAND_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { iconShape } from '@views/drive/lib/iconShape';

test('지도 장소마다 선 아이콘이 있다', () => {
  for (const { respawnName } of ISLAND_PLACES) assert.ok(iconShape(respawnName), respawnName);
});

test('없는 이름은 null', () => {
  assert.equal(iconShape('없는-아이콘'), null);
});
