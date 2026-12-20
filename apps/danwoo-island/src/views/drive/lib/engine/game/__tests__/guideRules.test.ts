import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  GUIDE_STEP,
  GUIDE_STEPS,
  GUIDE_TRIGGER,
  type GuideSignals,
  type GuideStep,
  hasStrayedFrom,
  nextHint,
  parseGuide,
  pickGuideTarget,
  satisfiedHints,
  serializeGuide,
  shouldReplace,
} from '@views/drive/lib/engine/game/guideRules';

const IDLE: GuideSignals = {
  traveled: 0,
  interactions: 0,
  hasOpenedMap: false,
  stamps: 0,
  seconds: 0,
  hasStrayed: false,
};
const MOVED = { ...IDLE, traveled: GUIDE_TRIGGER.driveDistance + 1 };
const seen = (...steps: GuideStep[]) => new Set(steps);

describe('parseGuide', () => {
  it('저장한 적이 없으면 첫 방문', () => {
    assert.deepEqual([...parseGuide(null)], []);
  });

  it('본 안내를 되읽는다', () => {
    const raw = serializeGuide(seen(GUIDE_STEP.map, GUIDE_STEP.drive));
    assert.deepEqual([...parseGuide(raw)], [GUIDE_STEP.drive, GUIDE_STEP.map]);
  });

  it('이전 형식(v1 단계 번호)은 지나온 안내만 본 것으로 옮긴다', () => {
    assert.deepEqual([...parseGuide('{"version":1,"step":1,"isShown":false}')], [GUIDE_STEP.drive]);
    assert.deepEqual([...parseGuide('{"version":1,"step":1,"isShown":true}')], [GUIDE_STEP.drive, GUIDE_STEP.interact]);
    assert.deepEqual([...parseGuide('{"version":1,"step":3,"isShown":false}')], GUIDE_STEPS);
  });

  it('깨진 값은 이미 다 본 것으로 쳐서 다시 띄우지 않는다', () => {
    const broken = ['', '{', 'null', '3', '{"version":1,"step":-1,"isShown":false}', '{"version":2}', '{"version":9}'];
    for (const raw of broken) assert.deepEqual([...parseGuide(raw)], GUIDE_STEPS, raw);
  });

  it('모르는 안내 이름은 버린다', () => {
    assert.deepEqual([...parseGuide('{"version":2,"seen":["drive","fly",3]}')], [GUIDE_STEP.drive]);
  });
});

describe('nextHint', () => {
  it('처음에는 운전 안내', () => {
    assert.equal(nextHint(seen(), IDLE), GUIDE_STEP.drive);
  });

  it('움직이기 전에는 상호작용 안내를 띄우지 않는다', () => {
    assert.equal(nextHint(seen(GUIDE_STEP.drive), IDLE), null);
    assert.equal(nextHint(seen(GUIDE_STEP.drive), MOVED), GUIDE_STEP.interact);
  });

  it('지도 안내는 Enter 안내가 끝난 뒤 두 번째 도장에, 또는 60초 주행 뒤에 뜬다', () => {
    const driven = seen(GUIDE_STEP.drive);
    const guided = seen(GUIDE_STEP.drive, GUIDE_STEP.interact);
    assert.equal(nextHint(driven, { ...MOVED, stamps: GUIDE_TRIGGER.mapStamps }), GUIDE_STEP.interact);
    assert.equal(nextHint(guided, { ...MOVED, stamps: 1 }), null);
    assert.equal(nextHint(guided, { ...MOVED, stamps: GUIDE_TRIGGER.mapStamps }), GUIDE_STEP.map);
    assert.equal(nextHint(driven, { ...MOVED, seconds: GUIDE_TRIGGER.mapSeconds }), GUIDE_STEP.map);
    assert.equal(nextHint(guided, { ...MOVED, seconds: 59 }), null);
  });

  it('이미 한 행동의 안내는 띄우지 않고 본 것으로 넘긴다', () => {
    const done = { ...MOVED, interactions: 1, hasOpenedMap: true, stamps: 5 };
    assert.equal(nextHint(seen(), done), null);
    assert.deepEqual(satisfiedHints(seen(), done), GUIDE_STEPS);
    assert.deepEqual(satisfiedHints(seen(GUIDE_STEP.drive), done), [GUIDE_STEP.interact, GUIDE_STEP.map]);
  });

  it('한 번 본 안내는 다시 고르지 않는다', () => {
    assert.equal(nextHint(seen(...GUIDE_STEPS), { ...MOVED, stamps: 9 }), null);
  });
});

describe('pickGuideTarget', () => {
  const resume = { x: 40, z: 0, name: 'career' };
  const board = { x: 6, z: 0, name: 'behindTheScene' };
  const lab = { x: -10, z: 0, name: 'lab' };

  it('아직 도장을 찍지 않은 곳 가운데 지금 자리에서 가장 가까운 곳을 고른다', () => {
    assert.equal(pickGuideTarget({ x: 0, z: 0 }, [resume, board, lab], new Set())?.name, 'behindTheScene');
    assert.equal(pickGuideTarget({ x: 0, z: 0 }, [resume, board, lab], new Set(['behindTheScene']))?.name, 'lab');
  });

  it('도착한 자리가 바뀌면 고르는 곳도 바로 바뀐다', () => {
    assert.equal(pickGuideTarget({ x: 38, z: 0 }, [resume, board, lab], new Set())?.name, 'career');
  });

  it('핵심 장소를 먼저 고르고, 조작법처럼 가까운 곁가지는 핵심을 다 돈 뒤에 고른다', () => {
    const controls = { x: 2, z: 0, name: 'controls' };
    const projects = { x: 60, z: 0, name: 'projects', isCore: true };
    const blog = { x: 30, z: 0, name: 'behindTheScene', isCore: true };
    assert.equal(pickGuideTarget({ x: 0, z: 0 }, [controls, projects, blog], new Set())?.name, 'behindTheScene');
    assert.equal(pickGuideTarget({ x: 0, z: 0 }, [controls, projects], new Set())?.name, 'projects');
    assert.equal(pickGuideTarget({ x: 0, z: 0 }, [controls, projects], new Set(['projects']))?.name, 'controls');
  });

  it('다 찍었으면 고를 곳이 없다', () => {
    assert.equal(pickGuideTarget({ x: 0, z: 0 }, [board], new Set(['behindTheScene'])), null);
  });
});

describe('hasStrayedFrom', () => {
  it('처음 거리보다 한참 멀어져야 다른 데로 간 것으로 본다', () => {
    assert.equal(hasStrayedFrom(30, 30 + GUIDE_TRIGGER.strayDistance), false);
    assert.equal(hasStrayedFrom(30, 31 + GUIDE_TRIGGER.strayDistance), true);
    assert.equal(hasStrayedFrom(30, 5), false);
  });

  it('다른 데로 가 버리면 지도 안내가 이어받는다', () => {
    const strayed = { ...MOVED, hasStrayed: true };
    assert.equal(nextHint(seen(GUIDE_STEP.drive), strayed), GUIDE_STEP.map);
  });
});

describe('shouldReplace', () => {
  const strayed = { ...MOVED, hasStrayed: true };

  it('떠 있는 Enter 안내만, 화살표와 딴 데로 간 뒤에만 지도 안내에 자리를 내준다', () => {
    assert.equal(shouldReplace(GUIDE_STEP.interact, GUIDE_STEP.map, strayed), true);
    assert.equal(shouldReplace(GUIDE_STEP.drive, GUIDE_STEP.map, strayed), false);
    assert.equal(shouldReplace(GUIDE_STEP.interact, null, strayed), false);
  });

  it('화살표를 따라가는 중이면 시간이 오래 걸려도 목적지를 거두지 않는다', () => {
    const slow = { ...MOVED, seconds: GUIDE_TRIGGER.mapSeconds * 2 };
    assert.equal(shouldReplace(GUIDE_STEP.interact, GUIDE_STEP.map, slow), false);
  });
});
