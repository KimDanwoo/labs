import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { APPROACH_DISTANCE, NEAR_DISTANCE } from '@views/drive/lib/engine/game/pointProximity';
import {
  ARRIVAL,
  arrivalCandidates,
  arrivalPose,
  placeTarget,
  reachPoses,
  unreachablePoints,
  unresolvedPlaces,
} from '@views/drive/lib/engine/game/respawnAim';

const close = (actual: number, expected: number): void => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual}`);
const heading = (rotation: number): { x: number; z: number } => ({ x: Math.cos(rotation), z: -Math.sin(rotation) });
const home = { x: 0, z: 0, rotation: 2 };
const DEFAULT_STANDOFF = NEAR_DISTANCE - ARRIVAL.reachInset;
const pointTarget = (x: number, z: number, label = '출발!') => ({
  x,
  z,
  radius: ARRIVAL.pointRadius,
  standoff: DEFAULT_STANDOFF,
  reach: NEAR_DISTANCE,
  label,
});

describe('placeTarget', () => {
  const points = [
    { x: 1, z: 0, text: '장애물 다시 놓기' },
    { x: 9, z: 0, text: '출발!' },
    { x: -40, z: 0, text: '출발!' },
  ];

  it('가장 가까운 점이 아니라 장소가 이름 붙인 점을 고른다', () => {
    assert.deepEqual(placeTarget({ pointText: '출발!' }, home, points), pointTarget(9, 0));
  });

  it('같은 이름이 여럿이면 그 장소에서 가까운 쪽', () => {
    assert.deepEqual(placeTarget({ pointText: '출발!' }, { x: -30, z: 0 }, points), pointTarget(-40, 0));
  });

  it('점이 없는 장소는 볼거리 자리를 쓰고, 그것도 없으면 대상이 없다', () => {
    const landmark = { x: 5, z: 5, radius: 4, standoff: 7 };
    assert.equal(placeTarget({ landmark }, home, points), landmark);
    assert.equal(placeTarget({ pointText: '없는 점', landmark }, home, points), landmark);
    assert.equal(placeTarget({}, home, points), null);
    assert.equal(placeTarget({ pointText: '없는 점' }, home, points), null);
  });

  it('표시 이름이 바뀌어도 열쇠가 붙은 점은 그대로 찾고, 자리마다 도착 거리를 따로 줄 수 있다', () => {
    const keyed = [...points, { x: 4, z: 0, text: '바뀐 이름', place: 'social', reach: 6 }];
    const target = placeTarget({ pointKey: 'social', standoff: 3 }, home, keyed);
    assert.deepEqual(target, { ...pointTarget(4, 0, '바뀐 이름'), standoff: 3, reach: 6 });
  });

  it('이름이 같아도 다른 장소에 딸린 점은 고르지 않는다', () => {
    const shared = [
      { x: 1, z: 0, text: 'Danwoo Lab', place: 'social' },
      { x: 30, z: 0, text: 'Danwoo Lab' },
    ];
    assert.equal(placeTarget({ pointText: 'Danwoo Lab' }, home, shared)?.x, 30);
  });

  it('도착 거리는 점이 닿는 거리 안쪽이라 내리자마자 누를 수 있다', () => {
    for (const reach of [NEAR_DISTANCE, 3.8, 5.2, 9]) {
      const target = placeTarget({ pointText: '출발!' }, home, [{ x: 9, z: 0, text: '출발!', reach }]);
      assert.ok((target?.standoff ?? Infinity) < reach);
      assert.ok((target?.standoff ?? 0) <= ARRIVAL.standoff);
    }
    assert.ok(ARRIVAL.standoff < APPROACH_DISTANCE);
  });
});

describe('arrivalPose', () => {
  it('대상 앞 standoff 거리로 다가가 그쪽을 바라본다', () => {
    const pose = arrivalPose(home, pointTarget(3, 4));
    close(Math.hypot(3 - pose.x, 4 - pose.z), DEFAULT_STANDOFF);
    close(heading(pose.rotation).x, 3 / 5);
    close(heading(pose.rotation).z, 4 / 5);
  });

  it('standoff보다 가까우면 자리는 그대로 두고 방향만 돌린다', () => {
    const pose = arrivalPose(home, { x: 0, z: -5, radius: 4, standoff: 13 });
    close(pose.x, 0);
    close(pose.z, 0);
    close(heading(pose.rotation).z, -1);
  });

  it('다가가는 방향을 정해 두면 그 방향으로 대상을 보며 선다', () => {
    const pose = arrivalPose(home, pointTarget(10, 10), Math.PI / 2);
    close(pose.x, 10);
    close(pose.z, 10 + DEFAULT_STANDOFF);
    close(heading(pose.rotation).z, -1);
  });

  it('대상이 없거나 같은 자리면 원래 자리 그대로', () => {
    assert.equal(arrivalPose(home, null), home);
    assert.equal(arrivalPose(home, pointTarget(0, 0)), home);
  });
});

describe('arrivalCandidates', () => {
  it('처음 자리는 원래 도착 자리이고, 나머지도 모두 대상을 보며 점이 닿는 거리 안에 선다', () => {
    const target = pointTarget(10, 10);
    const [first, ...rest] = arrivalCandidates(home, target);
    const preferred = arrivalPose(home, target);
    close(first?.x ?? NaN, preferred.x);
    close(first?.z ?? NaN, preferred.z);
    assert.ok(rest.length > 0);
    for (const pose of rest) {
      const toward = heading(pose.rotation);
      const distance = Math.hypot(target.x - pose.x, target.z - pose.z);
      close(toward.x, (target.x - pose.x) / distance);
      assert.ok(distance > 0);
      assert.ok(distance < target.reach);
    }
  });

  it('점이 없는 볼거리는 막히면 더 물러나서라도 자리를 찾는다', () => {
    const landmark = { x: 10, z: 10, radius: 10, standoff: 6 };
    const distances = arrivalCandidates(home, landmark).map((pose) => Math.hypot(10 - pose.x, 10 - pose.z));
    assert.ok(Math.max(...distances) > landmark.standoff);
  });
});

describe('unresolvedPlaces', () => {
  const sources = STAMP_PLACES.map(({ respawnName: name, pointKey, pointText, landmark }) => ({
    name,
    pointKey,
    pointText,
    landmark: landmark ? { x: 0, z: 0, radius: landmark.radius, standoff: landmark.standoff } : undefined,
  }));
  const labelled = STAMP_PLACES.flatMap(({ pointText }) => (pointText ? [{ x: 0, z: 0, text: pointText }] : []));
  const keyed = STAMP_PLACES.flatMap(({ pointKey }) => (pointKey ? [{ x: 0, z: 0, text: '', place: pointKey }] : []));

  it('도장 장소 15곳이 모두 표식을 찾는다', () => {
    assert.deepEqual(unresolvedPlaces(sources, [...labelled, ...keyed]), []);
  });

  it('이름이 달라져 점을 못 찾은 장소는 조용히 넘어가지 않고 이름을 돌려준다', () => {
    const renamed = labelled.map((spot) => (spot.text === '쥬크박스' ? { ...spot, text: 'Jukebox' } : spot));
    assert.deepEqual(unresolvedPlaces(sources, [...renamed, ...keyed]), ['jukebox']);
    assert.deepEqual(unresolvedPlaces(sources, labelled), ['social']);
  });
});

describe('unreachablePoints', () => {
  const open = { x: 0, z: 0, text: '열린 자리' };
  const walled = { x: 40, z: 0, text: '막힌 자리', reach: 3 };
  const isOutsideWall = (pose: { x: number; z: number }): boolean =>
    Math.hypot(pose.x - walled.x, pose.z - walled.z) > 3;

  it('닿는 거리 안에 차가 설 빈자리가 하나도 없는 점만 골라낸다', () => {
    assert.deepEqual(unreachablePoints([open, walled], isOutsideWall), [walled]);
    assert.deepEqual(
      unreachablePoints([open, walled], () => true),
      [],
    );
  });

  it('살펴보는 자리는 모두 점을 바라보며 닿는 거리 안에 있다', () => {
    const target = placeTarget({ pointText: '막힌 자리' }, home, [walled]);
    assert.ok(target);
    const poses = reachPoses(target);
    assert.ok(poses.length > 0);
    for (const pose of poses) {
      const distance = Math.hypot(walled.x - pose.x, walled.z - pose.z);
      assert.ok(distance < walled.reach);
      close(heading(pose.rotation).x, (walled.x - pose.x) / distance);
    }
  });
});
