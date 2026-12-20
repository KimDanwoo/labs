import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { alea } from 'seedrandom';
import type * as THREE from 'three/webgpu';

import { BLOSSOM, blossomGeometry } from '@views/drive/lib/engine/game/world/flowerGeometry';
import { fieldSize } from '@views/drive/lib/engine/game/world/grassField';
import { closedCurve } from '@views/drive/lib/engine/game/world/layout/curves';
import { TRACK } from '@views/drive/lib/engine/game/world/layout/islandLayout';
import { ISLAND_SCATTER } from '@views/drive/lib/engine/game/world/layout/islandScatter';
import { offPaving, PAVING_REACH, trackEdgeDistance } from '@views/drive/lib/engine/game/world/layout/plantingRoom';
import { SHRUB_SPECIES, shrubGeometries, shrubKind } from '@views/drive/lib/engine/game/world/shrubGeometry';
import { bladeIndexCount, TUFT, tuftGeometry } from '@views/drive/lib/engine/game/world/tuftGeometry';

const TRIANGLE = 3;
const OLD_BUSH_TRIANGLES = 80;
const FERN = 2;
const STEM_TRIANGLES = 1;

describe('shrubGeometries', () => {
  const geometries = shrubGeometries();
  const trianglesOf = (geometry: THREE.BufferGeometry): number => (geometry.index?.count ?? 0) / TRIANGLE;

  it('종마다 따로 만들고, 잎 수 × (마디 - 1) × 2 삼각형이다', () => {
    assert.equal(geometries.length, SHRUB_SPECIES.length);
    for (const [kind, { leaves, rows }] of SHRUB_SPECIES.entries()) {
      const geometry = geometries[kind];
      assert.ok(geometry);
      assert.equal(trianglesOf(geometry), leaves * (rows.length - 1) * 2);
    }
  });

  it('한 포기의 삼각형이 옛 덤불 하나 분량을 넘지 않는다', () => {
    for (const geometry of geometries)
      assert.ok(trianglesOf(geometry) <= OLD_BUSH_TRIANGLES, `${trianglesOf(geometry)}`);
  });

  it('뿌리는 흔들리지 않고 잎 끝은 흔들린다', () => {
    for (const geometry of geometries) {
      const flora = geometry.getAttribute('flora');
      const sways = Array.from({ length: flora.count }, (_, vertex) => flora.getX(vertex));
      assert.equal(Math.min(...sways), 0);
      assert.ok(Math.max(...sways) > 0.5);
    }
  });

  it('잎이 땅 아래로 내려가지 않는다', () => {
    for (const geometry of geometries) {
      geometry.computeBoundingBox();
      assert.ok((geometry.boundingBox?.min.y ?? -1) >= 0);
    }
  });
});

describe('shrubKind', () => {
  const random = alea('shrubPlanting');
  const kinds = ISLAND_SCATTER.bushes.map(([x, z]) => shrubKind(x, z, random()));
  const share = (kind: number): number => kinds.filter((value) => value === kind).length / kinds.length;

  it('같은 자리와 같은 난수면 같은 종을 고르고, 세 종이 모두 섬에 심긴다', () => {
    assert.equal(shrubKind(10, -4, 0.3), shrubKind(10, -4, 0.3));
    for (const kind of [0, 1, 2]) assert.ok(share(kind) > 0);
  });

  it('깃털 같은 고사리는 드물고 넓은 잎 두 종이 섬을 채운다', () => {
    assert.ok(share(FERN) < 0.15, `${share(FERN)}`);
    assert.ok(share(0) + share(1) > 0.85);
  });

  it('한 덤불 구역 안에서는 한 종이 우세하다', () => {
    const local = shrubKind(1, 1, 0);
    assert.equal(shrubKind(5, 9, 0.5), local);
  });
});

describe('tuftGeometry', () => {
  const geometry = tuftGeometry();
  const blade = geometry.getAttribute('blade');

  it('포기 하나는 정해진 잎 수만큼의 꼭짓점과 삼각형으로 이뤄진다', () => {
    assert.equal(geometry.getAttribute('position').count, TUFT.blades * TUFT.verticesPerBlade);
    assert.equal((geometry.index?.count ?? 0) / TRIANGLE, TUFT.blades * TUFT.trianglesPerBlade);
    assert.equal(bladeIndexCount(TUFT.blades), geometry.index?.count);
  });

  it('낮은 품질의 잎은 앞쪽 잎 몇 장이라 같은 포기에서 덜어 낸다', () => {
    const lowVertices = TUFT.lowBlades * TUFT.verticesPerBlade;
    for (let vertex = 0; vertex < blade.count; vertex += 1) {
      assert.equal(blade.getW(vertex), Number(vertex >= lowVertices));
    }
    const lowIndices = Array.from(geometry.index?.array ?? []).slice(0, bladeIndexCount(TUFT.lowBlades));
    assert.ok(lowIndices.every((index) => index < lowVertices));
  });

  it('뿌리는 땅에 붙어 흔들리지 않고 잎 끝만 흔들린다', () => {
    const position = geometry.getAttribute('position');
    for (let vertex = 0; vertex < position.count; vertex += 1) {
      if (position.getY(vertex) === 0) assert.equal(blade.getX(vertex), 0);
    }
  });
});

describe('blossomGeometry', () => {
  it('꽃잎 다섯 장과 꽃대 하나로 이뤄진다', () => {
    const triangles = blossomGeometry().getAttribute('position').count / TRIANGLE;
    assert.equal(triangles, BLOSSOM.petals * BLOSSOM.trianglesPerPetal + STEM_TRIANGLES);
  });
});

describe('fieldSize', () => {
  it('보이는 영역을 덮되 지도처럼 넓어져도 포기가 성기지 않게 상한을 둔다', () => {
    assert.ok(fieldSize(30) >= 60);
    assert.equal(fieldSize(300), fieldSize(1000));
    assert.ok(fieldSize(1) > 0);
  });
});

describe('offPaving', () => {
  const kept = offPaving(ISLAND_SCATTER.bushes);
  const curve = closedCurve(TRACK.centerline, 24);

  function exactEdgeDistance(x: number, z: number): number {
    const distances = curve.map((from, index) => {
      const to = curve[(index + 1) % curve.length] ?? from;
      const span = [to[0] - from[0], to[1] - from[1]] as const;
      const ratio = ((x - from[0]) * span[0] + (z - from[1]) * span[1]) / (span[0] ** 2 + span[1] ** 2);
      const along = Math.min(1, Math.max(0, ratio));
      return Math.hypot(x - from[0] - span[0] * along, z - from[1] - span[1] * along);
    });
    return Math.min(...distances) - TRACK.width / 2;
  }

  it('남은 덤불은 모두 트랙 포장 밖에 선다', () => {
    for (const [x, z] of kept) assert.ok(exactEdgeDistance(x, z) > PAVING_REACH, `${x}, ${z}`);
  });

  it('포장 위 덤불만 걸러 내고 나머지는 그대로 둔다', () => {
    const removed = ISLAND_SCATTER.bushes.length - kept.length;
    assert.ok(removed > 0);
    assert.ok(removed < ISLAND_SCATTER.bushes.length / 4, `${removed}`);
  });

  it('트랙 한가운데는 폭의 절반만큼 안쪽이다', () => {
    const [x, z] = TRACK.centerline[0];
    assert.ok(Math.abs(trackEdgeDistance(x, z) + TRACK.width / 2) < 0.5);
  });
});
