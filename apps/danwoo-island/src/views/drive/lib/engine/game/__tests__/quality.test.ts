import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  createFrameWatch,
  initialLevel,
  judgeFrame,
  QUALITY,
  Quality,
  VERDICT,
} from '@views/drive/lib/engine/game/quality';

const DESKTOP = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/130', maxTouchPoints: 0 };
const IPAD = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', maxTouchPoints: 5 };
const PHONE = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile', maxTouchPoints: 5 };
const FAST = { delta: 1 / 60, deltaAverage: 1 / 60 };
const SLOW = { delta: 1 / 12, deltaAverage: 1 / 30 };
const THROTTLED = { delta: 1, deltaAverage: 1 / 30 };
const isShown = (): boolean => false;

function clock(): (quality: Quality, frame: typeof FAST, seconds: number) => void {
  let elapsed = 0;
  return (quality, frame, seconds) => {
    for (const end = elapsed + seconds; elapsed < end; elapsed += frame.delta) {
      quality.observeFrame({ elapsed, deltaAverage: frame.deltaAverage });
    }
  };
}

describe('initialLevel', () => {
  it('데스크톱은 고품질, 휴대폰과 데스크톱 UA로 오는 아이패드는 저품질로 시작한다', () => {
    assert.equal(initialLevel(DESKTOP), QUALITY.high);
    assert.equal(initialLevel(PHONE), QUALITY.low);
    assert.equal(initialLevel(IPAD), QUALITY.low);
  });
});

describe('Quality.observeFrame', () => {
  it('고품질에서 40fps 아래가 3초 넘게 이어지면 한 번 낮추고 알린다', () => {
    const quality = new Quality(DESKTOP, isShown);
    const run = clock();
    const changes: number[] = [];
    quality.events.on('change', (level) => changes.push(level));
    run(quality, FAST, 10);
    run(quality, SLOW, 3.5);
    assert.equal(quality.level, QUALITY.low);
    assert.deepEqual(changes, [QUALITY.low]);
  });

  it('로딩 중(처음 8초)과 잠깐의 끊김은 보지 않는다', () => {
    const quality = new Quality(DESKTOP, isShown);
    const run = clock();
    run(quality, SLOW, 7);
    run(quality, FAST, 2);
    run(quality, SLOW, 2);
    run(quality, FAST, 1);
    assert.equal(quality.level, QUALITY.high);
  });

  it('사용자가 직접 고른 품질은 자동으로 바꾸지 않는다', () => {
    const quality = new Quality(DESKTOP, isShown);
    const run = clock();
    quality.changeLevel(QUALITY.high);
    run(quality, FAST, 10);
    run(quality, SLOW, 10);
    assert.equal(quality.level, QUALITY.high);
  });

  it('가려진 탭처럼 프레임이 1초씩 벌어지는 동안과 돌아온 직후 3초는 느린 것으로 세지 않는다', () => {
    const quality = new Quality(DESKTOP, isShown);
    const run = clock();
    run(quality, FAST, 10);
    run(quality, THROTTLED, 30);
    run(quality, SLOW, 2.5);
    run(quality, FAST, 5);
    assert.equal(quality.level, QUALITY.high);
  });

  it('숨겨진 문서에서는 느려도 낮추지 않는다', () => {
    let isHidden = true;
    const quality = new Quality(DESKTOP, () => isHidden);
    const run = clock();
    run(quality, SLOW, 20);
    assert.equal(quality.level, QUALITY.high);
    isHidden = false;
    run(quality, SLOW, 7);
    assert.equal(quality.level, QUALITY.low);
  });

  it('자동으로 낮춘 뒤 20초 동안 여유가 이어지면 다시 높이고, 두 번째로 낮아지면 그대로 둔다', () => {
    const quality = new Quality(DESKTOP, isShown);
    const run = clock();
    const changes: number[] = [];
    quality.events.on('change', (level) => changes.push(level));
    run(quality, FAST, 10);
    run(quality, SLOW, 3.5);
    run(quality, FAST, 15);
    assert.equal(quality.level, QUALITY.low);
    run(quality, FAST, 10);
    assert.equal(quality.level, QUALITY.high);
    run(quality, SLOW, 7);
    run(quality, FAST, 60);
    assert.deepEqual(changes, [QUALITY.low, QUALITY.high, QUALITY.low]);
  });

  it('휴대폰처럼 처음부터 저품질인 기기와 사용자가 낮춘 품질은 올리지 않는다', () => {
    const phone = new Quality(PHONE, isShown);
    const chosen = new Quality(DESKTOP, isShown);
    const run = clock();
    chosen.changeLevel(QUALITY.low);
    run(phone, FAST, 60);
    run(chosen, FAST, 60);
    assert.equal(phone.level, QUALITY.low);
    assert.equal(chosen.level, QUALITY.low);
  });

  it('자동으로 돌리면 기기 기본 품질로 돌아가고 다시 프레임을 보고 낮춘다', () => {
    const quality = new Quality(DESKTOP, isShown);
    const run = clock();
    quality.changeLevel(QUALITY.low);
    quality.useAutomatic();
    assert.equal(quality.level, QUALITY.high);
    run(quality, FAST, 10);
    run(quality, SLOW, 7);
    assert.equal(quality.level, QUALITY.low);
  });
});

describe('Quality.observeFrame 일시 정지', () => {
  it('섬 전체를 보는 동안은 느려도 낮추지 않고, 끝난 뒤 3초가 지나야 다시 잰다', () => {
    const quality = new Quality(DESKTOP, isShown);
    let elapsed = 0;
    const run = (seconds: number, isPaused: boolean): void => {
      for (const end = elapsed + seconds; elapsed < end; elapsed += SLOW.delta) {
        quality.observeFrame({ elapsed, deltaAverage: SLOW.deltaAverage, isPaused });
      }
    };
    run(20, true);
    assert.equal(quality.level, QUALITY.high);
    run(5, false);
    assert.equal(quality.level, QUALITY.high);
    run(2, false);
    assert.equal(quality.level, QUALITY.low);
  });
});

describe('judgeFrame', () => {
  it('준비 시간이 지나기 전에는 판단하지 않고, 느린 구간이 끊기면 처음부터 다시 센다', () => {
    const watch = createFrameWatch();
    const slow = { deltaAverage: 1 / 30, isHidden: false, isLowered: false };
    for (let elapsed = 0; elapsed <= 8.25; elapsed += 0.25) {
      assert.equal(judgeFrame(watch, { ...slow, elapsed }), VERDICT.keep);
    }
    assert.equal(watch.slowSince, 8);
    judgeFrame(watch, { ...slow, elapsed: 8.5, deltaAverage: 1 / 60 });
    judgeFrame(watch, { ...slow, elapsed: 8.75 });
    judgeFrame(watch, { ...slow, elapsed: 9 });
    assert.equal(watch.slowSince, 8.75);
  });
});
