import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { Ticker } from '@views/drive/lib/engine/game/ticker';
import { formatRaceDelta, formatRaceTime } from '@views/drive/lib/engine/game/utilities/time';
import { arrowAngle, ndcToScreen } from '@views/drive/lib/engine/game/world/areas/circuitArrow';
import { CircuitClock } from '@views/drive/lib/engine/game/world/areas/circuitClock';
import { distanceToSegment, touchRatio } from '@views/drive/lib/engine/game/world/areas/circuitCrossing';
import {
  GHOST,
  GHOST_MAX_VALUES,
  GhostRecorder,
  sampleGhost,
  type GhostPose,
} from '@views/drive/lib/engine/game/world/areas/circuitGhost';
import {
  isRaceLive,
  isRaceOn,
  nextState,
  progressLabel,
  type CircuitState,
  type RaceAction,
} from '@views/drive/lib/engine/game/world/areas/circuitRaceState';
import { LAP_TIME, parseBestRun, serializeBestRun } from '@views/drive/lib/engine/game/world/areas/circuitStorage';

const DEFAULT_SCALE = 2;
const SLOW_FRAME_MS = 200;
const SLOW_FRAMES = 50;
const VIEWPORT = { width: 390, height: 844 };
const MARGIN = 24;
const EPSILON = 0.011;

const poseAt = (x: number): GhostPose => ({ position: { x, y: 0, z: 0 }, quaternion: { x: 0, y: 0, z: 0, w: 1 } });

function near(actual: number, expected: number, tolerance = EPSILON): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≉ ${expected}`);
}

describe('CircuitClock', () => {
  it('느린 프레임에서도 물리가 나아간 시간만큼만 흐른다', () => {
    const ticker = new Ticker();
    ticker.scale = DEFAULT_SCALE;
    const clock = new CircuitClock();
    clock.start();
    for (let frame = 1; frame <= SLOW_FRAMES; frame += 1) {
      ticker.update(frame * SLOW_FRAME_MS);
      clock.advance(ticker.deltaScaled, DEFAULT_SCALE);
    }
    near(clock.elapsed, SLOW_FRAMES * ticker.maxDelta, 1e-9);
    assert.ok(clock.elapsed < ticker.elapsed / 2);
  });

  it('멈춘 뒤에는 흐르지 않고 다시 시작하면 0부터 센다', () => {
    const clock = new CircuitClock();
    clock.advance(1, DEFAULT_SCALE);
    assert.equal(clock.elapsed, 0);
    clock.start();
    clock.advance(1, DEFAULT_SCALE);
    assert.equal(clock.stop(), 0.5);
    clock.advance(1, DEFAULT_SCALE);
    assert.equal(clock.elapsed, 0.5);
    clock.start();
    assert.equal(clock.elapsed, 0);
  });
});

describe('GhostRecorder · sampleGhost', () => {
  it('프레임 간격과 무관하게 10Hz 격자로 기록하고 사이를 보간해 재생한다', () => {
    const recorder = new GhostRecorder();
    for (const time of [0.016, 0.07, 0.13, 0.21, 0.34, 0.5]) recorder.record(time, poseAt(time * 10));
    const data = recorder.finish();
    assert.ok(data);
    assert.equal(data.length, 6 * GHOST.stride);
    assert.ok(data.every(Number.isInteger));
    near(sampleGhost(data, 0.1)?.position.x ?? NaN, 1);
    near(sampleGhost(data, 0.25)?.position.x ?? NaN, 2.5);
    assert.equal(sampleGhost(data, 0.51), null);
    assert.equal(sampleGhost(data, -1), null);
  });

  it('반대 부호 쿼터니언 사이도 짧은 쪽으로 보간해 단위 길이를 유지한다', () => {
    const scale = GHOST.rotationScale;
    const data = [0, 0, 0, 0, 0, 0, scale, 0, 0, 0, 0, 0, 0, -scale];
    const pose = sampleGhost(data, 0.05);
    assert.ok(pose);
    near(Math.abs(pose.quaternion.w), 1);
  });

  it('상한을 넘는 주행은 더 쌓지 않고 유령을 남기지 않는다', () => {
    const recorder = new GhostRecorder();
    recorder.record(0, poseAt(0));
    recorder.record(GHOST.maxSeconds + 5, poseAt(1));
    recorder.record(GHOST.maxSeconds + 50, poseAt(2));
    assert.equal(recorder.finish(), null);
    const short = new GhostRecorder();
    short.record(0, poseAt(0));
    assert.equal(short.finish(), null);
  });
});

describe('기록 표기', () => {
  it('밀리초로 한 번 반올림해 mm:ss.mmm으로 쓴다', () => {
    assert.equal(formatRaceTime(0), '00:00.000');
    assert.equal(formatRaceTime(57.666), '00:57.666');
    assert.equal(formatRaceTime(59.9996), '01:00.000');
    assert.equal(formatRaceTime(125.0004), '02:05.000');
    assert.equal(formatRaceTime(3599.999), '59:59.999');
    assert.equal(formatRaceTime(-1), '00:00.000');
  });

  it('차이도 같은 반올림을 거친 두 값의 차로 쓴다', () => {
    assert.equal(formatRaceDelta(19.5, 20), '−0.500');
    assert.equal(formatRaceDelta(58.001, 57.666), '+0.335');
    assert.equal(formatRaceDelta(61.2344, 60), '+1.234');
    assert.equal(formatRaceDelta(40, 40.0004), '+0.000');
  });
});

describe('주행 상태', () => {
  const STATES: CircuitState[] = ['pending', 'starting', 'counting', 'running', 'ending'];
  const ACTIONS: RaceAction[] = ['start', 'counted', 'go', 'restart', 'finish', 'abort', 'returned'];

  it('한 바퀴는 정해진 순서로만 넘어간다', () => {
    const lap: RaceAction[] = ['start', 'counted', 'go', 'restart', 'go', 'finish', 'returned'];
    let state: CircuitState = 'pending';
    for (const action of lap) {
      const next = nextState(state, action);
      assert.ok(next, `${state} + ${action}`);
      state = next;
    }
    assert.equal(state, 'pending');
  });

  it('끝나는 중·시작하는 중에는 다시 시작도 그만하기도 받지 않는다', () => {
    for (const state of ['ending', 'starting'] as const) {
      for (const action of ['start', 'restart', 'finish', 'abort', 'go'] as const) {
        assert.equal(nextState(state, action), null);
      }
    }
    assert.equal(nextState('pending', 'restart'), null);
    assert.equal(nextState('pending', 'abort'), null);
    assert.equal(nextState('counting', 'restart'), null);
    assert.equal(nextState('counting', 'finish'), null);
  });

  it('어느 상태에 어떤 동작이 와도 정의된 상태로만 간다', () => {
    for (const state of STATES) {
      for (const action of ACTIONS) {
        const next = nextState(state, action);
        assert.ok(next === null || STATES.includes(next));
      }
    }
    assert.deepEqual(STATES.filter(isRaceOn), ['starting', 'counting', 'running']);
    assert.deepEqual(STATES.filter(isRaceLive), ['counting', 'running']);
  });

  it('체크포인트를 다 지나면 결승선이 남았다고 알린다', () => {
    assert.equal(progressLabel(0, 11), '0/11');
    assert.equal(progressLabel(10, 11), '10/11');
    assert.equal(progressLabel(11, 11), '결승선으로');
  });
});

describe('체크포인트 통과 시점', () => {
  const a = { x: -3, y: 10 };
  const b = { x: 3, y: 10 };
  const radius = 2;

  it('선분까지의 거리를 끝점까지 포함해 잰다', () => {
    near(distanceToSegment(0, 7, a, b), 3);
    near(distanceToSegment(7, 10, a, b), 4);
  });

  it('두 위치 사이에서 감지 원이 처음 닿는 비율을 찾는다', () => {
    const ratio = touchRatio({ from: { x: 0, y: 6 }, to: { x: 0, y: 9 }, radius }, a, b);
    assert.ok(ratio !== null);
    near(ratio, 2 / 3, 1e-3);
  });

  it('이미 닿아 있으면 0, 닿지 않으면 null이다', () => {
    assert.equal(touchRatio({ from: { x: 0, y: 9 }, to: { x: 0, y: 9.5 }, radius }, a, b), 0);
    assert.equal(touchRatio({ from: { x: 0, y: 0 }, to: { x: 0, y: 5 }, radius }, a, b), null);
    assert.equal(touchRatio({ from: { x: 9, y: 0 }, to: { x: 9, y: 20 }, radius }, a, b), null);
  });

  it('한 프레임에 선을 통째로 넘어가도 놓치지 않는다', () => {
    const ratio = touchRatio({ from: { x: 0, y: 5 }, to: { x: 0, y: 14 }, radius }, a, b);
    assert.ok(ratio !== null);
    near(ratio, 1 / 3, 1e-3);
  });

  it('시계는 직전 프레임과 지금 사이를 비율로 잇는다', () => {
    const clock = new CircuitClock();
    clock.start();
    clock.advance(2, DEFAULT_SCALE);
    clock.advance(1, DEFAULT_SCALE);
    near(clock.at(0), 1, 1e-9);
    near(clock.at(0.5), 1.25, 1e-9);
    near(clock.at(1), 1.5, 1e-9);
  });
});

describe('parseBestRun', () => {
  const ghost = Array.from({ length: GHOST.stride * 2 }, (_, index) => index);

  it('저장한 값을 그대로 되읽는다', () => {
    const run = { time: 41.2345, splits: [5.1, 10.2], ghost };
    assert.deepEqual(parseBestRun(serializeBestRun(run)), { time: 41.235, splits: [5.1, 10.2], ghost });
  });

  it('깨졌거나 옛 형식이면 기록 없음으로 본다', () => {
    for (const raw of [null, '', '{', 'null', '42', '"x"', '[]', '{"time":"41"}', '{"time":-1}', '{"time":1e9}']) {
      assert.equal(parseBestRun(raw), null);
    }
  });

  it('차로 낼 수 없는 기록은 받지 않는다', () => {
    assert.equal(parseBestRun('{"time":0.001}'), null);
    assert.equal(parseBestRun(JSON.stringify({ time: LAP_TIME.min - 0.001 })), null);
    assert.equal(parseBestRun(JSON.stringify({ time: LAP_TIME.min }))?.time, LAP_TIME.min);
  });

  it('범위를 벗어난 구간 시간과 유령 좌표는 버린다', () => {
    const far = ghost.map((value, index) => (index === 0 ? 1e9 : value));
    const spun = ghost.map((value, index) => (index === GHOST.stride - 1 ? 5000 : value));
    assert.equal(parseBestRun(JSON.stringify({ time: 40, ghost: far }))?.ghost, null);
    assert.equal(parseBestRun(JSON.stringify({ time: 40, ghost: spun }))?.ghost, null);
    assert.deepEqual(parseBestRun('{"time":40,"splits":[5,-1]}')?.splits, []);
    assert.deepEqual(parseBestRun('{"time":40,"splits":[5,41]}')?.splits, []);
    assert.deepEqual(parseBestRun('{"time":40,"splits":[9,5]}')?.splits, []);
    assert.deepEqual(parseBestRun('{"time":40,"splits":[5,40]}')?.splits, [5, 40]);
    const tooMany = JSON.stringify({ time: 40, splits: Array.from({ length: 65 }, () => 1) });
    assert.deepEqual(parseBestRun(tooMany)?.splits, []);
  });

  it('시간만 멀쩡하면 시간은 살리고 망가진 구간·유령은 버린다', () => {
    const oversized = JSON.stringify(Array.from({ length: GHOST_MAX_VALUES + GHOST.stride }, () => 0));
    assert.deepEqual(parseBestRun('{"time":40,"splits":[1,"a"],"ghost":[1,2,3]}'), {
      time: 40,
      splits: [],
      ghost: null,
    });
    assert.equal(parseBestRun(`{"time":40,"ghost":${oversized}}`)?.ghost, null);
    assert.equal(parseBestRun('{"time":40,"ghost":[1,null,3,4,5,6,7]}')?.ghost, null);
  });
});

describe('체크포인트 방향 화살표', () => {
  const car = { x: 195, y: 500 };

  it('화면 안에 보이면 화살표를 띄우지 않는다', () => {
    assert.equal(arrowAngle(car, ndcToScreen({ x: 0.2, y: 0.5 }, false, VIEWPORT), VIEWPORT, MARGIN), null);
  });

  it('화면 밖이면 차에서 그쪽을 가리킨다', () => {
    const right = arrowAngle(car, ndcToScreen({ x: 1.6, y: 0 }, false, VIEWPORT), VIEWPORT, MARGIN);
    assert.ok(right !== null && Math.cos(right) > 0);
  });

  it('카메라 뒤에 있으면 투영이 뒤집히므로 반대로 가리킨다', () => {
    const behind = arrowAngle(car, ndcToScreen({ x: 0.1, y: 0.3 }, true, VIEWPORT), VIEWPORT, MARGIN);
    assert.ok(behind !== null && Math.sin(behind) > 0 && Math.cos(behind) < 0);
  });
});
