import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as THREE from 'three';

import { FOCUS, type FocusPoint, LEAD, SCREEN_RIGHT, SPHERICAL } from '@views/drive/lib/engine/game/view/viewConfig';
import { damping, followLag, followTarget, smoothFocus } from '@views/drive/lib/engine/game/view/viewControls';

const TOLERANCE = 1e-9;
const SETTLE_STEPS = 600;
const STEP = 1 / 60;

function focusAt(velocity: THREE.Vector3): FocusPoint {
  return {
    trackedPosition: new THREE.Vector3(3, 0, -4),
    trackedVelocity: velocity,
    lead: new THREE.Vector2(),
    isTracking: true,
    position: new THREE.Vector3(),
    smoothedPosition: new THREE.Vector3(),
    magnet: { active: false, multiplier: 0 },
  };
}

function settle(focus: FocusPoint, leadSeconds: number): void {
  for (let step = 0; step < SETTLE_STEPS; step += 1) followTarget(focus, STEP, leadSeconds);
}

describe('시점', () => {
  it('화면 오른쪽 방향은 카메라 방위에 수직인 단위 벡터다', () => {
    const [x, z] = SCREEN_RIGHT;
    const towardCamera = [Math.sin(SPHERICAL.theta), Math.cos(SPHERICAL.theta)] as const;
    assert.ok(Math.abs(x * towardCamera[0] + z * towardCamera[1]) < TOLERANCE);
    assert.ok(Math.abs(Math.hypot(x, z) - 1) < TOLERANCE);
  });

  it('따라가는 지연을 속도만큼 메우고, 그 위로 한도까지만 앞서간다', () => {
    const speed = 40;
    const focus = focusAt(new THREE.Vector3(speed, 0, 0));
    settle(focus, LEAD.seconds);
    const ahead = focus.position.x - focus.trackedPosition.x;
    assert.ok(Math.abs(ahead - (speed * followLag(STEP) + LEAD.max)) < 1e-3);
    assert.ok(Math.abs(focus.position.z - focus.trackedPosition.z) < TOLERANCE);
  });

  it('부드럽게 따라간 화면 중심은 어떤 속도에서도 차보다 한도 이상 앞서거나 뒤처지지 않는다', () => {
    for (const speed of [5, 15, 40]) {
      const focus = focusAt(new THREE.Vector3(speed, 0, 0));
      for (let step = 0; step < SETTLE_STEPS; step += 1) {
        focus.trackedPosition.x += speed * STEP;
        followTarget(focus, STEP, LEAD.seconds);
        smoothFocus(focus, STEP);
      }
      const centreAhead = focus.smoothedPosition.x - focus.trackedPosition.x;
      assert.ok(centreAhead >= 0, `speed ${speed}: ${centreAhead}`);
      assert.ok(centreAhead <= LEAD.max + 1e-3, `speed ${speed}: ${centreAhead}`);
    }
  });

  it('부드럽게 따라가는 비율은 프레임을 나눠 밟아도 같다', () => {
    const once = damping(FOCUS.easingSpeed, STEP * 2);
    const half = damping(FOCUS.easingSpeed, STEP);
    assert.ok(Math.abs(once - (1 - (1 - half) ** 2)) < TOLERANCE);
  });

  it('프레임 간격이 들쭉날쭉해도 일정한 속도의 차와 화면 중심 거리는 흔들리지 않는다', () => {
    const speed = 30;
    const focus = focusAt(new THREE.Vector3(speed, 0, 0));
    const aheads: number[] = [];
    for (let step = 0; step < SETTLE_STEPS; step += 1) {
      const delta = step % 2 === 0 ? STEP : STEP * 2;
      focus.trackedPosition.x += speed * delta;
      followTarget(focus, delta, LEAD.seconds);
      smoothFocus(focus, delta);
      aheads.push(focus.smoothedPosition.x - focus.trackedPosition.x);
    }
    const settled = aheads.slice(-SETTLE_STEPS / 2);
    assert.ok(Math.max(...settled) - Math.min(...settled) < 1e-6);
  });

  it('차를 따라가는 동안에는 프레임 길이에 따라 중심이 끌려가지 않는다', () => {
    const focus = focusAt(new THREE.Vector3(12, 0, 0));
    focus.magnet = { active: true, multiplier: FOCUS.magnetMultiplier };
    settle(focus, LEAD.seconds);
    const short = focus.position.x;
    followTarget(focus, STEP * 2, LEAD.seconds);
    const long = focus.position.x - 12 * (followLag(STEP * 2) - followLag(STEP));
    assert.ok(Math.abs(short - long) < 1e-3);
  });

  it('움직임 줄이기에서는 차를 그대로 따라간다', () => {
    const focus = focusAt(new THREE.Vector3(100, 0, 0));
    settle(focus, 0);
    assert.equal(focus.position.x, focus.trackedPosition.x);
  });
});
