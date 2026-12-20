import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import {
  HOLD_BACK_MARGIN,
  holdBackAround,
  latestStamp,
  mergeStamps,
  MILESTONE,
  parseStamps,
  passportProgress,
  placesOfPoint,
  serializeStamps,
  spotsWithin,
  stampableHere,
  stampMilestone,
  stillHeld,
} from '@views/drive/lib/engine/game/passportRules';

const NAMES = ['a', 'b', 'c'];
const PLACES = [{ respawnName: 'a', isCore: true }, { respawnName: 'b', isCore: true }, { respawnName: 'c' }];
const stamped = (...names: string[]) => Object.fromEntries(names.map((name) => [name, 1000]));

describe('parseStamps', () => {
  it('저장한 도장과 찍은 시각을 되읽는다', () => {
    assert.deepEqual(parseStamps(serializeStamps({ c: 30, a: 10 }), NAMES), { a: 10, c: 30 });
  });

  it('이전 형식(v1 이름 목록)은 날짜 없는 도장으로 옮기고 없어진 장소는 버린다', () => {
    const legacy = JSON.stringify({ version: 1, stamps: ['c', 'beachStart', 'a', 3] });
    assert.deepEqual(parseStamps(legacy, NAMES), { a: null, c: null });
  });

  it('깨졌거나 모양·버전이 다른 값은 빈 여권으로 본다', () => {
    const broken = [
      '{',
      'null',
      '7',
      '"a"',
      '[]',
      '{"version":2}',
      '{"version":2,"stamps":"a"}',
      '{"version":2,"stamps":["a"]}',
      '{"version":1,"stamps":{"a":1}}',
      '{"version":0,"stamps":{"a":1}}',
    ];
    for (const raw of [null, '', ...broken]) assert.deepEqual(parseStamps(raw, NAMES), {}, String(raw));
  });

  it('모르는 장소는 버리고 시각이 이상하면 날짜만 비운다', () => {
    const raw = JSON.stringify({ version: 2, stamps: { a: 'yesterday', gone: 5, b: -1, c: 12 } });
    assert.deepEqual(parseStamps(raw, NAMES), { a: null, b: null, c: 12 });
  });

  it('지금 장소 12곳의 id로 저장한 도장은 이름이 바뀌어도 그대로 되읽는다', () => {
    const storedIds = [
      'projects',
      'career',
      'behindTheScene',
      'lab',
      'social',
      'circuit',
      'beachGoal',
      'jukebox',
      'achievements',
      'bonfire',
      'controls',
      'ebbIslet',
    ];
    const placeNames = STAMP_PLACES.map(({ respawnName }) => respawnName);
    assert.deepEqual([...placeNames].sort(), [...storedIds].sort());
    const stored = Object.fromEntries(storedIds.map((id, index) => [id, index + 1]));
    const raw = JSON.stringify({ version: 2, stamps: stored });
    assert.deepEqual(parseStamps(raw, placeNames), stored);
  });
});

describe('mergeStamps', () => {
  it('다른 탭이 찍은 도장을 잃지 않고 합친다', () => {
    assert.deepEqual(mergeStamps({ a: 50 }, { b: 70 }), { a: 50, b: 70 });
  });

  it('같은 장소는 먼저 찍은 시각을 남기고, 날짜 없는 쪽은 있는 쪽을 따른다', () => {
    assert.deepEqual(mergeStamps({ a: 50, b: null, c: null }, { a: 20, b: 70, c: null }), { a: 20, b: 70, c: null });
  });
});

describe('passportProgress', () => {
  it('전체와 핵심을 따로 센다', () => {
    const progress = passportProgress(PLACES, stamped('a', 'c'));
    assert.deepEqual([progress.count, progress.total, progress.coreCount, progress.coreTotal], [2, 3, 1, 2]);
    assert.equal(progress.isComplete, false);
    assert.equal(progress.isCoreComplete, false);
  });
});

describe('stampMilestone', () => {
  const at = (...names: string[]) => passportProgress(PLACES, stamped(...names));

  it('보통 도장', () => {
    assert.equal(stampMilestone(at(), at('a')), MILESTONE.stamp);
  });

  it('핵심을 다 채운 순간에만 핵심 완성', () => {
    assert.equal(stampMilestone(at('a'), at('a', 'b')), MILESTONE.coreComplete);
  });

  it('마지막 도장이 핵심이어도 전체 완성이 앞선다', () => {
    assert.equal(stampMilestone(at('a', 'c'), at('a', 'b', 'c')), MILESTONE.complete);
    assert.equal(stampMilestone(at('a', 'b'), at('a', 'b', 'c')), MILESTONE.complete);
  });
});

describe('spotsWithin', () => {
  it('장소마다 제 반경 안쪽에 들어왔을 때만 고른다', () => {
    const spots = [
      { name: 'point', x: 3, z: 0, radius: 3.2, standoff: 1.8 },
      { name: 'edge', x: 0, z: 4, radius: 4, standoff: 0 },
      { name: 'wide', x: 6, z: 8, radius: 10.5, standoff: 0 },
      { name: 'far', x: 30, z: 0, radius: 3.2, standoff: 1.8 },
    ];
    assert.deepEqual(spotsWithin(spots, { x: 0, z: 0 }), ['point', 'wide']);
  });
});

describe('순간이동 뒤 도장 미루기', () => {
  const spots = [
    { name: 'board', x: 0, z: 0, radius: 3.2, standoff: 4.5 },
    { name: 'neighbor', x: 9, z: 0, radius: 3.2, standoff: 4.5 },
  ];
  const landing = { x: 4.5, z: 0 };
  const outside = { x: -(3.2 + HOLD_BACK_MARGIN + 1), z: 0 };
  const atBoard = { x: 1, z: 0 };

  it('내린 자리 둘레의 장소는 미뤄 두고 반경 안에 들어가도 찍지 않는다', () => {
    const held = holdBackAround(spots, new Set(), landing);
    assert.deepEqual([...held].sort(), ['board', 'neighbor']);
    assert.deepEqual(stampableHere(spots, stillHeld(spots, held, atBoard), atBoard), []);
  });

  it('둘레 밖으로 달려 나갔다가 다시 들어오면 찍는다', () => {
    const held = holdBackAround(spots, new Set(), landing);
    const released = stillHeld(spots, held, outside);
    assert.deepEqual([...released], []);
    assert.deepEqual(stampableHere(spots, stillHeld(spots, released, atBoard), atBoard), ['board']);
  });
});

describe('latestStamp', () => {
  it('가장 나중에 찍은 도장을 고르고, 날짜 없는 도장은 가장 오래된 것으로 본다', () => {
    assert.equal(latestStamp({ a: 10, b: 30, c: 20 }), 'b');
    assert.equal(latestStamp({ a: null, c: 5 }), 'c');
    assert.equal(latestStamp({ a: null }), 'a');
    assert.equal(latestStamp({}), null);
  });
});

describe('placesOfPoint', () => {
  const places = [
    { respawnName: 'lab', pointText: 'Danwoo Lab' },
    { respawnName: 'social', pointKey: 'social' },
    { respawnName: 'falls' },
  ];

  it('누른 점이 속한 장소를 고르고, 이름이 같아도 다른 장소에 딸린 점은 섞지 않는다', () => {
    assert.deepEqual(placesOfPoint(places, { text: 'Danwoo Lab' }), ['lab']);
    assert.deepEqual(placesOfPoint(places, { text: 'Danwoo Lab', place: 'social' }), ['social']);
    assert.deepEqual(placesOfPoint(places, { text: '바람개비' }), []);
  });

  it('점이 있는 실제 장소는 모두 제 점을 눌렀을 때 그 장소 하나만 찍힌다', () => {
    const pointed = STAMP_PLACES.filter(({ pointText, pointKey }) => pointText !== undefined || pointKey !== undefined);
    for (const { respawnName, pointText = '', pointKey } of pointed) {
      assert.deepEqual(placesOfPoint(STAMP_PLACES, { text: pointText, place: pointKey }), [respawnName]);
    }
  });
});
