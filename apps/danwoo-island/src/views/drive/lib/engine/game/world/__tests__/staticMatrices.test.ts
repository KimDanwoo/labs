import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as THREE from 'three/webgpu';

import { describeObject, findMovedStatic, freezeMatrices } from '@views/drive/lib/engine/game/world/staticMatrices';

const isNever = (): boolean => false;

function prop(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'crate';
  root.position.set(1, 2, 3);
  const lid = new THREE.Object3D();
  lid.name = 'lid';
  lid.rotation.y = 1;
  root.add(lid);
  return root;
}

describe('staticMatrices', () => {
  it('하위 전체의 행렬을 한 번 계산하고 자동 갱신을 끈다', () => {
    const root = prop();
    const frozen = freezeMatrices(root, isNever);
    assert.equal(frozen.length, 2);
    assert.ok(frozen.every((object) => !object.matrixAutoUpdate));
    assert.deepEqual(new THREE.Vector3().setFromMatrixPosition(root.matrix).toArray(), [1, 2, 3]);
  });

  it('고정한 뒤 옮기고 행렬을 갱신하지 않은 것만 찾는다', () => {
    const root = prop();
    const frozen = freezeMatrices(root, isNever);
    assert.deepEqual(findMovedStatic(frozen), []);
    const lid = root.children[0];
    assert.ok(lid);
    lid.position.x = 0.5;
    root.position.y = 5;
    root.updateMatrix();
    assert.deepEqual(findMovedStatic(frozen), [lid]);
    assert.equal(describeObject(lid), 'lid < crate');
  });

  it('다시 자동 갱신으로 돌린 것은 문제 삼지 않는다', () => {
    const root = prop();
    const frozen = freezeMatrices(root, isNever);
    root.matrixAutoUpdate = true;
    root.position.x = 9;
    assert.deepEqual(findMovedStatic(frozen), []);
  });

  it('코드가 옮기는 것과 그 하위는 고정하지 않는다', () => {
    const root = prop();
    const lid = root.children[0];
    assert.ok(lid);
    const hinge = new THREE.Object3D();
    lid.add(hinge);
    const frozen = freezeMatrices(root, (object) => object === lid);
    assert.deepEqual(frozen, [root]);
    assert.equal(lid.matrixAutoUpdate, true);
    assert.equal(hinge.matrixAutoUpdate, true);
  });
});
