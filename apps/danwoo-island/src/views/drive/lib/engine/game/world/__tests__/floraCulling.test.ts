import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { QUALITY } from '@views/drive/lib/engine/game/quality';
import { CULL_CELL_SIZE, cullCell, groupByCell } from '@views/drive/lib/engine/game/world/cullCells';
import {
  density,
  GRASS_CELL,
  isCellInField,
  LOW_SHARE,
  lushness,
  plantCell,
  shownTufts,
  TUFT_SPACING,
  TUFT_STRIDE,
} from '@views/drive/lib/engine/game/world/grassField';
import { faceNormalY, UNDERSIDE_LIMIT, withoutUndersides } from '@views/drive/lib/engine/game/world/treeLod';

describe('cullCell', () => {
  it('같은 칸 안의 자리는 같은 칸, 경계를 넘으면 다른 칸이다', () => {
    assert.equal(cullCell([1, 1]), cullCell([CULL_CELL_SIZE - 1, CULL_CELL_SIZE - 1]));
    assert.notEqual(cullCell([1, 1]), cullCell([CULL_CELL_SIZE + 1, 1]));
    assert.notEqual(cullCell([1, 1]), cullCell([-1, 1]));
  });

  it('칸별로 묶어도 하나도 빠지거나 겹치지 않는다', () => {
    const points = Array.from({ length: 50 }, (_, index): [number, number] => [index * 7 - 170, (index * 13) % 90]);
    const groups = groupByCell(points, (point) => point);
    assert.equal(groups.flat().length, points.length);
    assert.equal(new Set(groups.flat()).size, points.length);
    for (const group of groups) assert.equal(new Set(group.map(cullCell)).size, 1);
  });
});

describe('풀밭 칸', () => {
  const { size } = GRASS_CELL;
  const allGrass = (): number => 1;
  const leftHalf = (x: number): number => Number(x < size / 2);
  const seeds = (tufts: Float32Array): number[] =>
    Array.from({ length: tufts.length / TUFT_STRIDE }, (_, tuft) => tufts[tuft * TUFT_STRIDE + TUFT_STRIDE - 1] ?? 0);

  it('같은 칸은 늘 같은 자리에 심고, 포기는 칸 안에 있다', () => {
    const tufts = plantCell({ x: 2, z: -1 }, allGrass);
    assert.deepEqual(plantCell({ x: 2, z: -1 }, allGrass), tufts);
    for (let index = 0; index < tufts.length; index += TUFT_STRIDE) {
      const x = tufts[index] ?? 0;
      const z = tufts[index + 1] ?? 0;
      assert.ok(x >= 2 * size - TUFT_SPACING && x <= 3 * size + TUFT_SPACING);
      assert.ok(z >= -size - TUFT_SPACING && z <= TUFT_SPACING);
    }
  });

  it('풀밭이 아닌 땅에는 심지 않는다', () => {
    const tufts = plantCell({ x: 0, z: 0 }, leftHalf);
    assert.ok(tufts.length > 0);
    for (let index = 0; index < tufts.length; index += TUFT_STRIDE) assert.ok((tufts[index] ?? 0) < size / 2);
    assert.equal(plantCell({ x: 0, z: 0 }, () => 0).length, 0);
  });

  it('씨앗 순으로 놓여 낮은 품질은 같은 포기의 앞쪽 일부만 그린다', () => {
    const order = seeds(plantCell({ x: -3, z: 4 }, allGrass));
    assert.deepEqual(
      order,
      [...order].sort((a, b) => a - b),
    );
    assert.equal(shownTufts(100, 1), 100);
    assert.ok(shownTufts(100, LOW_SHARE) < 100);
  });

  it('무성한 곳은 빽빽하고 성긴 곳에도 몇 포기는 남는다', () => {
    assert.ok(density(1) === 1);
    assert.ok(density(0) > 0 && density(0) < density(1) / 2);
    for (const [x, z] of [
      [0, 0],
      [3.7, 51.2],
      [-63.9, 12],
    ] as const) {
      const lush = lushness(x, z);
      assert.ok(lush >= 0 && lush <= 1);
    }
  });

  it('밭 반경은 그릴 칸만 고른다', () => {
    const center = { x: 6, z: 6 };
    assert.equal(isCellInField({ x: 0, z: 0 }, center, 30), true);
    assert.equal(isCellInField({ x: 2, z: 2 }, center, 30), false);
    assert.equal(isCellInField({ x: 2, z: 2 }, center, 45), true);
    assert.equal(isCellInField({ x: -2, z: 0 }, center, 30), true);
    assert.equal(isCellInField({ x: -3, z: 0 }, center, 30), false);
  });
});

describe('나무 밑면 덜어 내기', () => {
  const position = [0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0];
  const up = [0, 2, 1];
  const down = [0, 1, 2];
  const side = [0, 1, 3];

  it('삼각형이 향하는 쪽의 위아래 성분을 구한다', () => {
    assert.equal(faceNormalY([0, 0, 0], [0, 0, 1], [1, 0, 0]), 1);
    assert.equal(faceNormalY([0, 0, 0], [1, 0, 0], [0, 0, 1]), -1);
    assert.equal(faceNormalY([0, 0, 0], [1, 0, 0], [0, 1, 0]), 0);
    assert.equal(faceNormalY([0, 0, 0], [0, 0, 0], [0, 1, 0]), 0);
  });

  it('아래를 보는 면만 빼고 위·옆을 보는 면은 순서대로 남긴다', () => {
    const index = [...up, ...down, ...side];
    for (const limit of Object.values(UNDERSIDE_LIMIT)) {
      assert.deepEqual(withoutUndersides(index, position, limit), [...up, ...side]);
    }
  });

  it('낮은 품질이 더 많이 덜어 낸다', () => {
    assert.ok(UNDERSIDE_LIMIT[QUALITY.low] > UNDERSIDE_LIMIT[QUALITY.high]);
    const slanted = [0, 0, 0, 0, 0, -1, 1, -0.6, 0];
    const normal = faceNormalY([0, 0, 0], [0, 0, -1], [1, -0.6, 0]);
    assert.ok(normal < UNDERSIDE_LIMIT[QUALITY.low] && normal > UNDERSIDE_LIMIT[QUALITY.high], `${normal}`);
    assert.equal(withoutUndersides([0, 1, 2], slanted, UNDERSIDE_LIMIT[QUALITY.high]).length, 3);
    assert.equal(withoutUndersides([0, 1, 2], slanted, UNDERSIDE_LIMIT[QUALITY.low]).length, 0);
  });
});
