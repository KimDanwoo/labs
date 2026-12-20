import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';

import { STATIC_FILTER_KEY, isUnusedStatic } from '../worldStaticFiles.mjs';

const ROOT = path.join(path.sep, 'checkout', 'static');
const isUnused = (relative) => isUnusedStatic(path.join(ROOT, relative), ROOT);

describe('isUnusedStatic', () => {
  it('원작 전용 폴더와 파일은 복사하지 않는다', () => {
    for (const relative of ['vehicle', 'ui/flags', 'explosiveCrates', 'bricks', 'ui/map', 'ui/discord.svg', 'ui/gear.svg', 'interactivePoints'])
      assert.equal(isUnused(relative), true, relative);
  });

  it('섬이 쓰는 파일은 그대로 복사한다', () => {
    for (const relative of ['areas/areas-compressed.glb', 'sounds/reveal/reveal-1.mp3', 'ui/islandMark.webp', 'palette.png'])
      assert.equal(isUnused(relative), false, relative);
  });

  it('basis 텍스처와 트랜스코더는 복사하지 않는다', () => {
    for (const relative of ['palette.ktx', 'terrain/terrain.ktx', 'basis'])
      assert.equal(isUnused(relative), true, relative);
  });

  it('제외 목록이 동기화 표식에 들어간다', () => {
    for (const entry of ['ui/flags', 'ui/map', 'Pally'])
      assert.ok(STATIC_FILTER_KEY.includes(entry), entry);
  });
});
