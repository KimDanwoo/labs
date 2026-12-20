import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { classifySurface, SURFACE, terrainTexel, trailStrength } from '@views/drive/lib/engine/game/trailSurface';

describe('classifySurface', () => {
  it('마른 모래, 잔디, 물을 가른다', () => {
    assert.equal(classifySurface({ grass: 0, depth: 0 }), SURFACE.sand);
    assert.equal(classifySurface({ grass: 0.9, depth: 0 }), SURFACE.turf);
    assert.equal(classifySurface({ grass: 0, depth: 0.3 }), SURFACE.water);
  });

  it('물에 잠긴 풀밭은 물로 본다', () => {
    assert.equal(classifySurface({ grass: 1, depth: 0.2 }), SURFACE.water);
  });
});

describe('terrainTexel', () => {
  it('월드 좌표를 지형 텍스처 칸으로 옮긴다', () => {
    assert.deepEqual(terrainTexel(0, 0, 512), [256, 256]);
    assert.deepEqual(terrainTexel(-96, 96, 512), [0, 511]);
  });

  it('섬 밖 좌표는 가장자리 칸으로 묶는다', () => {
    assert.deepEqual(terrainTexel(-500, 500, 512), [0, 511]);
  });
});

describe('trailStrength', () => {
  const grounded = { isGrounded: true, isBoosting: false };

  it('서 있거나 떠 있으면 먼지를 내지 않는다', () => {
    assert.equal(trailStrength({ ...grounded, speed: 1 }), 0);
    assert.equal(trailStrength({ speed: 20, isBoosting: true, isGrounded: false }), 0);
  });

  it('빠를수록 짙어지고 부스트에서 가장 짙다', () => {
    const slow = trailStrength({ ...grounded, speed: 4 });
    const fast = trailStrength({ ...grounded, speed: 30 });
    const boost = trailStrength({ ...grounded, speed: 12, isBoosting: true });
    assert.ok(slow > 0);
    assert.ok(fast > slow);
    assert.ok(boost > fast);
  });
});
