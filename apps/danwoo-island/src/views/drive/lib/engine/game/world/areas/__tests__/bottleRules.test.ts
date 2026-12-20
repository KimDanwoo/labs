import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PROJECTS_POINT_TEXT, STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { placesOfPoint } from '@views/drive/lib/engine/game/passportRules';
import { parseJson } from '@views/drive/lib/engine/game/utilities/json';
import {
  bottleCaption,
  parseFoundBottles,
  serializeFoundBottles,
} from '@views/drive/lib/engine/game/world/areas/bottleRules';

const SAJU = 'https://saju.danwoo.dev/';
const LAB = 'https://lab.danwoo.dev/';

describe('parseFoundBottles', () => {
  it('저장한 목록을 그대로 다시 읽는다', () => {
    const stored = serializeFoundBottles([SAJU, LAB]);
    assert.deepEqual(parseFoundBottles(parseJson(stored)), [SAJU, LAB]);
  });

  it('겹친 주소는 한 번만 남기고 문자열이 아닌 값은 버린다', () => {
    const data = { version: 1, urls: [SAJU, SAJU, 3, null, '', LAB] };
    assert.deepEqual(parseFoundBottles(data), [SAJU, LAB]);
  });

  it('버전이 다르거나 모양이 틀리면 빈 목록이다', () => {
    assert.deepEqual(parseFoundBottles({ version: 2, urls: [SAJU] }), []);
    assert.deepEqual(parseFoundBottles({ version: 1, urls: SAJU }), []);
    assert.deepEqual(parseFoundBottles([SAJU]), []);
    assert.deepEqual(parseFoundBottles(null), []);
    assert.deepEqual(parseFoundBottles(parseJson('{망가진')), []);
  });
});

describe('bottleCaption', () => {
  const project = { title: '청연사주', attributes: { role: '기획·개발' } };

  it('몇 번째 병인지와 제목·역할을 적는다', () => {
    assert.equal(bottleCaption(project, 0, 5), '유리병 1 / 5 · 청연사주 · 기획·개발');
  });

  it('프로젝트가 없으면 비운다', () => {
    assert.equal(bottleCaption(null, 0, 5), '');
  });
});

describe('유리병 도장', () => {
  it('어느 해변의 병을 열어도 유리병 해변 도장을 찍는다', () => {
    assert.deepEqual(placesOfPoint(STAMP_PLACES, { text: PROJECTS_POINT_TEXT }), ['projects']);
  });
});
