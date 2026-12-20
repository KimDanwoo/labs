import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { worldAsset } from '@views/drive/config/worldAsset';

describe('worldAsset', () => {
  it('월드 에셋 상대 경로에 /world/를 붙인다', () => {
    assert.equal(worldAsset('areas/areas-compressed.glb'), '/world/areas/areas-compressed.glb');
    assert.equal(worldAsset('./draco/draco_decoder.wasm'), '/world/draco/draco_decoder.wasm');
  });

  it('이미 해석된 URL은 그대로 둔다', () => {
    for (const url of [
      '/world/terrain/terrain.glb',
      '/_next/static/chunk.js',
      'https://lab.danwoo.dev/',
      'data:image/png;base64,AAAA',
      'blob:https://danwoo.dev/1234',
    ])
      assert.equal(worldAsset(url), url);
  });
});
