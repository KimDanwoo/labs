import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as THREE from 'three';

import { type FocusPoint, LEAD } from '@views/drive/lib/engine/game/view/viewConfig';
import { followTarget, smoothFocus } from '@views/drive/lib/engine/game/view/viewControls';

const STEP = 1 / 60;
const SETTLE_STEPS = 900;
const TIME_SCALE = 2;
const TOLERANCE = 1e-3;
const PINNED_CENTRE_AHEAD = [
  [10, 0.5405],
  [20, 1.081],
  [40, 0.162],
] as const;

function centreAheadAt(realSpeed: number): number {
  const focus: FocusPoint = {
    trackedPosition: new THREE.Vector3(),
    trackedVelocity: new THREE.Vector3(realSpeed / TIME_SCALE, 0, 0),
    lead: new THREE.Vector2(),
    isTracking: true,
    position: new THREE.Vector3(),
    smoothedPosition: new THREE.Vector3(),
    magnet: { active: false, multiplier: 0 },
  };
  for (let step = 0; step < SETTLE_STEPS; step += 1) {
    focus.trackedPosition.x += realSpeed * STEP;
    followTarget(focus, STEP, LEAD.seconds);
    smoothFocus(focus, STEP);
  }
  return focus.smoothedPosition.x - focus.trackedPosition.x;
}

describe('카메라 앞섬 고정값', () => {
  it('차 속도는 시간 배율로 나눈 값으로 들어오고, 그 결과 화면 중심 위치가 지금과 같다', () => {
    for (const [speed, ahead] of PINNED_CENTRE_AHEAD) {
      const measured = centreAheadAt(speed);
      assert.ok(Math.abs(measured - ahead) < TOLERANCE, `speed ${speed}: ${measured}`);
    }
  });
});
