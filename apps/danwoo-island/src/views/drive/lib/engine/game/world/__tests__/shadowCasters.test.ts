import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as THREE from 'three/webgpu';

import { Events } from '@views/drive/lib/engine/game/events';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { isNegligibleCaster, OWNS_SHADOW, pruneShadowCasters } from '@views/drive/lib/engine/game/world/shadowCasters';

function box(width: number, height: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, width));
  mesh.castShadow = true;
  return mesh;
}

describe('shadowCasters', () => {
  it('낮은 품질은 더 큰 소품까지 그림자를 끈다', () => {
    const stool = { size: 0.8, height: 0.5 };
    assert.equal(isNegligibleCaster(stool, QUALITY.high), false);
    assert.equal(isNegligibleCaster(stool, QUALITY.low), true);
    assert.equal(isNegligibleCaster({ size: 3, height: 2 }, QUALITY.low), false);
    assert.equal(isNegligibleCaster({ size: 3, height: 0.01 }, QUALITY.high), true);
  });

  it('품질이 바뀌면 작은 소품의 그림자를 다시 정한다', () => {
    const scene = new THREE.Scene();
    const pebble = box(0.1, 0.1);
    const stool = box(0.8, 0.5);
    const hut = box(3, 2);
    scene.add(pebble, stool, hut);
    const quality = { level: QUALITY.high as QualityLevel, events: new Events<{ change: [QualityLevel] }>() };
    pruneShadowCasters(scene, quality);
    assert.deepEqual([pebble.castShadow, stool.castShadow, hut.castShadow], [false, true, true]);
    quality.events.trigger('change', QUALITY.low);
    assert.deepEqual([pebble.castShadow, stool.castShadow, hut.castShadow], [false, false, true]);
    quality.events.trigger('change', QUALITY.high);
    assert.deepEqual([pebble.castShadow, stool.castShadow, hut.castShadow], [false, true, true]);
  });

  it('스스로 그림자를 정하는 메시는 품질이 바뀌어도 건드리지 않는다', () => {
    const scene = new THREE.Scene();
    const shrub = box(3, 2);
    shrub.userData[OWNS_SHADOW] = true;
    scene.add(shrub);
    const quality = { level: QUALITY.high as QualityLevel, events: new Events<{ change: [QualityLevel] }>() };
    pruneShadowCasters(scene, quality);
    shrub.castShadow = false;
    quality.events.trigger('change', QUALITY.low);
    assert.equal(shrub.castShadow, false);
  });
});
