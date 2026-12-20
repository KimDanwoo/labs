import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as THREE from 'three/webgpu';

import { Events } from '@views/drive/lib/engine/game/events';
import { SHADOW_ONLY_LAYER, ShadowMerge } from '@views/drive/lib/engine/game/world/shadowMerge';

function box(x: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicNodeMaterial());
  mesh.position.x = x;
  mesh.castShadow = true;
  return mesh;
}

function mergedCasters(scene: THREE.Scene): THREE.Mesh[] {
  return scene.children.filter((child): child is THREE.Mesh => child.layers.isEnabled(SHADOW_ONLY_LAYER));
}

function drawShadows(scene: THREE.Scene): void {
  for (const merged of mergedCasters(scene)) Reflect.apply(merged.onBeforeShadow, merged, []);
}

describe('ShadowMerge', () => {
  it('한 칸의 정적 그림자를 하나로 합치고, 움직이거나 숨은 것은 다음 프레임에 빼낸다', () => {
    const scene = new THREE.Scene();
    const first = box(1);
    const moved = box(3);
    const last = box(5);
    const meshes = [first, moved, last];
    scene.add(...meshes);
    const ticker = { events: new Events<{ tick: [] }>() };
    const merge = new ShadowMerge({ scene, ticker, movingVisuals: () => [], castsAtLevel: () => true });
    merge.build(meshes);
    assert.equal(mergedCasters(scene).length, 1);
    assert.deepEqual(
      meshes.map(({ castShadow }) => castShadow),
      [false, false, false],
    );

    moved.position.x += 1;
    scene.updateMatrixWorld();
    drawShadows(scene);
    ticker.events.trigger('tick');
    assert.equal(mergedCasters(scene).length, 1);
    assert.deepEqual(
      meshes.map(({ castShadow }) => castShadow),
      [false, true, false],
    );

    first.visible = false;
    drawShadows(scene);
    ticker.events.trigger('tick');
    assert.equal(mergedCasters(scene).length, 0);
    assert.equal(last.castShadow, true);
  });
});
