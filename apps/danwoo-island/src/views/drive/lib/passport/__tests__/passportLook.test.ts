import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PASSPORT_PAGE, STAMP_LOOK } from '@views/drive/config/passport';
import { STAMP_MARKS } from '@views/drive/config/stampMarks';
import { ISLAND_PLACES, STAMP_PLACES, START_PLACE } from '@views/drive/lib/engine/game/islandPlaces';
import { MILESTONE, parseStamps, passportProgress, serializeStamps } from '@views/drive/lib/engine/game/passportRules';
import { completedOn, passportPage, slotLabel, stampDate, toastCopy } from '@views/drive/lib/passport/passportText';
import { stampLook } from '@views/drive/lib/passport/stampLook';
import { EMPTY_PASSPORT, passportStore, TOAST_KIND } from '@views/drive/model/store/passportStore';

describe('도장 장소 데이터', () => {
  it('출발점을 뺀 12곳, 핵심 4곳', () => {
    assert.equal(STAMP_PLACES.length, ISLAND_PLACES.length - 1);
    assert.equal(STAMP_PLACES.length, 12);
    assert.equal(STAMP_PLACES.filter(({ isCore }) => isCore).length, 4);
    assert.ok(STAMP_PLACES.every(({ respawnName }) => respawnName !== START_PLACE));
  });

  it('도장 장소마다 도장 그림, 볼 것 한 줄, 도장이 찍힐 자리가 있다', () => {
    for (const { respawnName, highlight, pointText, pointKey, landmark } of STAMP_PLACES) {
      assert.ok(STAMP_MARKS[respawnName], respawnName);
      assert.ok(highlight, respawnName);
      assert.ok(pointText ?? pointKey ?? landmark, respawnName);
    }
  });

  it('없어진 장소가 든 예전 여권도 남은 도장만 읽는다', () => {
    const names = STAMP_PLACES.map(({ respawnName }) => respawnName);
    const raw = serializeStamps({ projects: 10, altar: 11, cookie: 12, toilet: 13, timeMachine: 14 });
    const stamps = parseStamps(raw, names);
    assert.deepEqual(stamps, { projects: 10 });
    assert.equal(passportProgress(STAMP_PLACES, stamps).count, 1);
  });
});

describe('stampLook', () => {
  it('같은 장소는 늘 같은 모양, 장소가 다르면 다른 모양', () => {
    assert.deepEqual(stampLook('projects'), stampLook('projects'));
    const turns = new Set(STAMP_PLACES.map(({ respawnName }) => stampLook(respawnName).turn));
    assert.ok(turns.size > STAMP_PLACES.length / 2);
  });

  it('기울기·잉크 세기·흩어진 자리는 정해 둔 범위 안', () => {
    for (const { respawnName } of STAMP_PLACES) {
      const { turn, pressure, driftX, driftY, seed } = stampLook(respawnName);
      assert.ok(Math.abs(turn) <= STAMP_LOOK.turn, respawnName);
      assert.ok(pressure >= STAMP_LOOK.pressure.min && pressure <= STAMP_LOOK.pressure.max, respawnName);
      assert.ok(Math.max(Math.abs(driftX), Math.abs(driftY)) <= STAMP_LOOK.drift, respawnName);
      assert.ok(Number.isInteger(seed) && seed >= 0 && seed < STAMP_LOOK.seeds, respawnName);
    }
  });
});

describe('여권 문구', () => {
  const [core] = STAMP_PLACES;
  assert.ok(core);
  const progress = passportProgress(STAMP_PLACES, { [core.respawnName]: 1 });

  it('완주한 날은 가장 늦게 찍은 도장의 날', () => {
    assert.equal(
      completedOn({ a: new Date(2026, 0, 2).getTime(), b: null, c: new Date(2026, 1, 3).getTime() }),
      '2026.02.03',
    );
    assert.equal(completedOn({ a: null }), '');
  });

  it('찍은 날짜는 연.월.일, 날짜를 모르면 비운다', () => {
    assert.equal(stampDate(new Date(2026, 10, 3).getTime()), '2026.11.03');
    assert.equal(stampDate(null), '');
  });

  it('칸의 이름에 도장 상태가 들어간다', () => {
    assert.match(slotLabel(core, false, null), /유리병 해변, 핵심, 도장 없음/);
    assert.match(slotLabel(core, true, new Date(2026, 0, 9).getTime()), /도장 찍음 2026\.01\.09/);
    assert.match(slotLabel(core, true, null), /도장 찍음\./);
  });

  it('도장 알림은 지금 개수를 함께 보여 준다', () => {
    const toast = { kind: TOAST_KIND.stamp, place: core.respawnName, milestone: MILESTONE.stamp };
    assert.deepEqual(toastCopy(toast, progress, STAMP_PLACES), {
      label: '핵심 도장 1/4 · 전체 1/12',
      title: '유리병 해변',
    });
    assert.equal(toastCopy({ ...toast, place: 'nowhere' }, progress, STAMP_PLACES), null);
    assert.equal(toastCopy({ kind: TOAST_KIND.issued }, progress, STAMP_PLACES)?.title, '여권을 받았어요');
  });
});

describe('passportPage', () => {
  it('수첩은 방금 찍은 도장이 있는 쪽에서 열린다', () => {
    assert.equal(passportPage('projects'), PASSPORT_PAGE.core);
    assert.equal(passportPage('jukebox'), PASSPORT_PAGE.island);
    assert.equal(passportPage(null), PASSPORT_PAGE.core);
    assert.equal(passportPage('없는 곳'), PASSPORT_PAGE.core);
  });

  it('다 모은 뒤에는 마지막 장(완주)에서 열린다', () => {
    const stamps = Object.fromEntries(STAMP_PLACES.map(({ respawnName }) => [respawnName, 1]));
    passportStore.publish({ progress: passportProgress(STAMP_PLACES, stamps) });
    assert.equal(passportPage('projects'), PASSPORT_PAGE.seal);
    passportStore.publish(EMPTY_PASSPORT);
  });
});
