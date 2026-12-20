import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as THREE from 'three/webgpu';

import { clusteredGeometry } from '@views/drive/lib/engine/game/world/treeLod';

const SLOTS = 4;
const LEAF_UV = 0.1;
const FLOWER_UV = 0.6;
const GRID = { cellSizes: [0.05, 0.1, 0.5], share: 0.2, slots: SLOTS };

function strip(
  segments: number,
  u: number,
  [offsetY, height]: readonly [number, number],
): { positions: number[]; uvs: number[]; sway: number[] } {
  const positions: number[] = [];
  const uvs: number[] = [];
  const sway: number[] = [];
  for (let step = 0; step < segments; step += 1) {
    const [x0, x1] = [step / segments, (step + 1) / segments];
    const quad = [
      [x0, offsetY],
      [x1, offsetY],
      [x1, offsetY + height],
      [x0, offsetY],
      [x1, offsetY + height],
      [x0, offsetY + height],
    ];
    for (const [x = 0, y = 0] of quad) {
      positions.push(x, y, 0);
      uvs.push(u, 0);
      sway.push(y);
    }
  }
  return { positions, uvs, sway };
}

function fixture(): THREE.BufferGeometry {
  const leaf = strip(40, LEAF_UV, [0, 1]);
  const flower = strip(10, FLOWER_UV, [2, 0.1]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([...leaf.positions, ...flower.positions], 3));
  geometry.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(new Array(leaf.positions.length + flower.positions.length).fill(0), 3),
  );
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([...leaf.uvs, ...flower.uvs], 2));
  geometry.setAttribute('sway', new THREE.Float32BufferAttribute([...leaf.sway, ...flower.sway], 1));
  geometry.setIndex([...Array(geometry.getAttribute('position').count).keys()]);
  return geometry;
}

const slotsOf = (geometry: THREE.BufferGeometry): Set<number> => {
  const uv = geometry.getAttribute('uv');
  return new Set(Array.from({ length: uv.count }, (_, vertex) => Math.floor(uv.getX(vertex) * SLOTS)));
};

describe('clusteredGeometry', () => {
  const source = fixture();
  const coarse = clusteredGeometry(source, GRID);
  const trianglesOf = (geometry: THREE.BufferGeometry): number => (geometry.index?.count ?? 0) / 3;

  it('삼각형을 크게 줄인다', () => {
    assert.ok(trianglesOf(coarse) < trianglesOf(source) / 2, `${trianglesOf(coarse)}`);
  });

  it('작은 색 조각도 사라지지 않는다', () => {
    assert.deepEqual(slotsOf(coarse), slotsOf(source));
  });

  it('원본의 다른 속성을 그대로 가진다', () => {
    assert.deepEqual(Object.keys(coarse.attributes).sort(), Object.keys(source.attributes).sort());
  });
});
