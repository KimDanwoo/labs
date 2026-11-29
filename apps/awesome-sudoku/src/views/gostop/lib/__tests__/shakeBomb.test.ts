import { ANNOUNCE_COPY } from '@views/gostop/config/copy';
import { CHOICE_SOURCE, GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { STEP_KIND } from '@views/gostop/config/playback';
import { REACTION } from '@views/gostop/config/rival';
import { RIVAL_ID } from '@views/gostop/config/story';
import { turnAction } from '@views/gostop/lib/ai';
import { announce } from '@views/gostop/lib/announce';
import { movesLeft } from '@views/gostop/lib/moves';
import { transitionSteps } from '@views/gostop/lib/playback';
import { rivalReaction } from '@views/gostop/lib/rival';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { winResult } from '@views/gostop/lib/score';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameAction, GameState, Side, Table } from '@views/gostop/model/types/gostop';
import { describe, expect, it } from 'vitest';

interface Parts {
  me?: number[];
  computer?: number[];
  floor?: number[];
  deck?: number[];
  myCaptured?: number[];
  rivalCaptured?: number[];
  turn?: Side;
  myPasses?: number;
}

const stateOf = (parts: Parts): GameState => ({
  ...INITIAL_STATE,
  phase: PHASE.PLAY,
  turn: parts.turn ?? SIDE.ME,
  passes: { [SIDE.ME]: parts.myPasses ?? 0, [SIDE.COMPUTER]: 0 },
  table: {
    hands: { [SIDE.ME]: parts.me ?? [], [SIDE.COMPUTER]: parts.computer ?? [] },
    floor: parts.floor ?? [],
    deck: parts.deck ?? [],
    captured: { [SIDE.ME]: parts.myCaptured ?? [], [SIDE.COMPUTER]: parts.rivalCaptured ?? [] },
  },
});

const allCards = (table: Table): number[] =>
  [...Object.values(table.hands), table.floor, table.deck, ...Object.values(table.captured)].flat();

const playMine = (state: GameState, card: number): GameState =>
  gameReducer(state, { type: GAME_ACTION.PLAY, side: SIDE.ME, card });

const passMine = (state: GameState): GameState => gameReducer(state, { type: GAME_ACTION.PASS, side: SIDE.ME });

const seeded = () => 0;

describe('흔들기', () => {
  const holdingThree = (deck: number[]): GameState =>
    stateOf({ me: [0, 1, 2, 30], computer: [31, 32], floor: [20], deck });

  it('손에 같은 달 3장을 들고 그 달 패를 내면 흔들기가 되고 세 장이 공개된다', () => {
    const shaken = playMine(holdingThree([40, 41, 42, 43]), 0);
    expect(shaken.lastTurn).toMatchObject({ played: [0], shown: [0, 1, 2], events: [TURN_EVENT.SHAKE] });
    expect(shaken.shakes).toEqual({ [SIDE.ME]: [1], [SIDE.COMPUTER]: [] });
    expect(shaken.passes[SIDE.ME]).toBe(0);
    expect(shaken.table.floor).toEqual([20, 0, 40]);
  });

  it('흔든 달의 남은 패를 낼 때는 다시 흔들지 않는다', () => {
    const shaken = playMine(holdingThree([40, 41, 42, 43]), 0);
    const afterRival = gameReducer(shaken, { type: GAME_ACTION.PLAY, side: SIDE.COMPUTER, card: 31 });
    const again = playMine(afterRival, 30);
    expect(again.lastTurn?.events).not.toContain(TURN_EVENT.SHAKE);
    expect(again.shakes[SIDE.ME]).toEqual([1]);
  });

  it('흔들며 낸 패와 같은 달을 뒤집으면 흔들기와 쪽이 함께 난다', () => {
    const shaken = playMine(holdingThree([3, 41, 42, 43]), 0);
    expect(shaken.lastTurn).toMatchObject({ taken: [0, 3], events: [TURN_EVENT.SHAKE, TURN_EVENT.JJOK] });
  });

  it('같은 달이 2장뿐이면 흔들기가 아니다', () => {
    const plain = playMine(stateOf({ me: [0, 1, 30], computer: [31], floor: [20], deck: [40, 41] }), 0);
    expect(plain.lastTurn).toMatchObject({ shown: [], events: [] });
    expect(plain.shakes[SIDE.ME]).toEqual([]);
  });

  it('흔든 횟수만큼 이긴 점수가 2배씩 된다', () => {
    const base = stateOf({ myCaptured: [0, 8, 28, 40, 4, 12, 29, 30] });
    const plainPoints = winResult(base, SIDE.ME).points;
    const twice = winResult({ ...base, shakes: { [SIDE.ME]: [1, 5], [SIDE.COMPUTER]: [9] } }, SIDE.ME);
    expect(twice).toMatchObject({ shakes: 2, points: plainPoints * 4 });
    expect(winResult({ ...base, shakes: { [SIDE.ME]: [], [SIDE.COMPUTER]: [9] } }, SIDE.ME).points).toBe(plainPoints);
  });

  it('흔들다 뻑이 나도 상대는 실수로 받아들인다', () => {
    const state = stateOf({ me: [0, 1, 2, 30], computer: [31, 32], floor: [20], deck: [40, 41, 42, 43] });
    const shaken = playMine(state, 0);
    const blunder = {
      ...shaken,
      lastTurn: shaken.lastTurn && { ...shaken.lastTurn, events: [TURN_EVENT.SHAKE, TURN_EVENT.PPUK] },
    };
    expect(rivalReaction(blunder, null, RIVAL_ID.TIGER).reaction).toBe(REACTION.MY_BLUNDER);
  });
});

describe('폭탄', () => {
  const bombReady = (parts: Parts = {}): GameState =>
    stateOf({
      me: [0, 1, 2, 30],
      computer: [31, 32, 33, 34],
      floor: [3, 20],
      deck: [40, 41, 42, 43, 44, 45],
      ...parts,
    });

  it('손에 3장, 바닥에 1장이면 세 장을 한꺼번에 내 넷을 먹고 피를 뺏고 폭탄패 2장을 받는다', () => {
    const bombed = playMine(bombReady({ rivalCaptured: [6] }), 1);
    expect(bombed.lastTurn).toMatchObject({
      played: [1, 0, 2],
      shown: [0, 1, 2],
      taken: [1, 0, 2, 3],
      stolen: [6],
      events: [TURN_EVENT.BOMB],
    });
    expect(bombed.table.hands[SIDE.ME]).toEqual([30]);
    expect(bombed.table.floor).toEqual([20, 40]);
    expect(bombed.passes[SIDE.ME]).toBe(2);
    expect(bombed.shakes[SIDE.ME]).toEqual([1]);
    expect(new Set(allCards(bombed.table)).size).toBe(allCards(bombReady({ rivalCaptured: [6] }).table).length);
  });

  it('손에 같은 달 4장이 다 있으면 네 장을 한꺼번에 내 모두 먹고 피를 뺏고 폭탄패 3장을 받는다', () => {
    const before = stateOf({
      me: [0, 1, 2, 3, 30],
      computer: [31, 32, 33, 34, 35],
      floor: [20],
      deck: [40, 41, 42, 43, 44, 45, 46, 47, 36, 37],
      rivalCaptured: [6],
    });
    const bombed = playMine(before, 2);
    expect(bombed.lastTurn).toMatchObject({
      played: [2, 0, 1, 3],
      shown: [0, 1, 2, 3],
      taken: [2, 0, 1, 3],
      stolen: [6],
      events: [TURN_EVENT.BOMB],
    });
    expect(bombed.table.hands[SIDE.ME]).toEqual([30]);
    expect(bombed.table.floor).toEqual([20, 40]);
    expect(bombed.passes[SIDE.ME]).toBe(3);
    expect(movesLeft(bombed, SIDE.ME)).toBe(movesLeft(before, SIDE.ME) - 1);
    const action: GameAction = { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 2 };
    expect(announce(before, bombed, action, rivalCopy(RIVAL_ID.TIGER))).toContain(`${ANNOUNCE_COPY.passName} 3`);
  });

  it('컴퓨터도 손에 4장이 다 있으면 한꺼번에 낸다', () => {
    const state = stateOf({
      turn: SIDE.COMPUTER,
      me: [30, 31, 32, 33, 34],
      computer: [0, 1, 2, 3, 20],
      floor: [24],
      deck: [40, 41, 42, 43, 44, 45, 46, 47, 36, 37],
    });
    const played = gameReducer(state, turnAction(state, SIDE.COMPUTER, seeded));
    expect(played.lastTurn?.events).toEqual([TURN_EVENT.BOMB]);
    expect(played.lastTurn?.taken).toHaveLength(4);
  });

  it('폭탄 뒤에도 더미 장수는 두 쪽의 남은 차례 수와 같다', () => {
    const before = bombReady();
    const bombed = playMine(before, 1);
    expect(before.table.deck).toHaveLength(movesLeft(before, SIDE.ME) + movesLeft(before, SIDE.COMPUTER) - 2);
    expect(movesLeft(bombed, SIDE.ME)).toBe(movesLeft(before, SIDE.ME) - 1);
  });

  it('폭탄 뒤 뒤집은 패가 바닥 2장과 같은 달이면 고른 다음에 폭탄이 처리된다', () => {
    const before = bombReady({ floor: [3, 20, 21], deck: [22, 41, 42, 43, 44, 45] });
    const choosing = playMine(before, 1);
    expect(choosing.phase).toBe(PHASE.CHOOSE);
    expect(choosing.table).toBe(before.table);
    expect(choosing.pending?.choice).toEqual({ source: CHOICE_SOURCE.FLIPPED, card: 22, options: [20, 21] });
    const done = gameReducer(choosing, { type: GAME_ACTION.CHOOSE, side: SIDE.ME, pick: 21 });
    expect(done.lastTurn?.taken).toEqual([1, 0, 2, 3, 22, 21]);
    expect(done.passes[SIDE.ME]).toBe(2);
    expect(done.table.floor).toEqual([20]);
  });

  it('컴퓨터도 폭탄을 낸다', () => {
    const state = stateOf({
      turn: SIDE.COMPUTER,
      computer: [0, 1, 2],
      me: [30],
      floor: [3, 20],
      deck: [40, 41, 42, 43],
    });
    const action = turnAction(state, SIDE.COMPUTER, seeded);
    const bombed = gameReducer(state, action);
    expect(bombed.lastTurn?.events).toEqual([TURN_EVENT.BOMB]);
    expect(bombed.passes[SIDE.COMPUTER]).toBe(2);
  });

  it('폭탄 차례의 재생 단계는 처음부터 끝까지 카드 수가 같다', () => {
    const before = bombReady({ rivalCaptured: [6] });
    const action: GameAction = { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 1 };
    const after = gameReducer(before, action);
    const steps = transitionSteps(before, after, action);
    expect(steps[0]?.kind).toBe(STEP_KIND.PLAY);
    const shownCards = steps.map((item) => [
      ...allCards(item.table),
      ...(item.revealed === null ? [] : [item.revealed]),
    ]);
    expect(shownCards.every((cards) => new Set(cards).size === allCards(before.table).length)).toBe(true);
    expect(steps.at(-1)?.table).toEqual(after.table);
    expect(steps.some((item) => item.cutIn !== null)).toBe(true);
  });
});

describe('폭탄패', () => {
  it('폭탄패를 내면 손패는 그대로 두고 더미만 뒤집는다', () => {
    const before = stateOf({ me: [30], computer: [31, 32], floor: [20, 16], deck: [21, 41, 42, 43], myPasses: 1 });
    const passed = passMine(before);
    expect(passed.lastTurn).toMatchObject({ played: [], flipped: 21, taken: [21, 20], events: [] });
    expect(passed.table.hands[SIDE.ME]).toEqual([30]);
    expect(passed.passes[SIDE.ME]).toBe(0);
    expect(passed.turn).toBe(SIDE.COMPUTER);
  });

  it('폭탄패가 없거나 내 차례가 아니면 낼 수 없다', () => {
    const none = stateOf({ me: [30], computer: [31], floor: [20], deck: [21, 41] });
    expect(passMine(none)).toBe(none);
    const rivalTurn = stateOf({
      me: [30],
      computer: [31],
      floor: [20],
      deck: [21, 41],
      myPasses: 1,
      turn: SIDE.COMPUTER,
    });
    expect(passMine(rivalTurn)).toBe(rivalTurn);
  });

  it('뒤집은 패가 바닥 2장과 같은 달이면 폭탄패 차례에도 고른다', () => {
    const before = stateOf({ me: [30], computer: [31, 32], floor: [20, 21], deck: [22, 41, 42, 43], myPasses: 1 });
    const action: GameAction = { type: GAME_ACTION.PASS, side: SIDE.ME };
    const choosing = gameReducer(before, action);
    expect(choosing.pending?.choice).toEqual({ source: CHOICE_SOURCE.FLIPPED, card: 22, options: [20, 21] });
    const lead = transitionSteps(before, choosing, action);
    expect(lead.map((item) => item.kind)).toEqual([STEP_KIND.REVEAL, STEP_KIND.ASK]);
    const choose: GameAction = { type: GAME_ACTION.CHOOSE, side: SIDE.ME, pick: 20 };
    const done = gameReducer(choosing, choose);
    const rest = transitionSteps(choosing, done, choose);
    expect(rest.map((item) => item.kind)).not.toContain(STEP_KIND.REVEAL);
    expect(rest.at(-1)?.table).toEqual(done.table);
    expect(done.passes[SIDE.ME]).toBe(0);
  });

  it('폭탄패 차례의 재생은 패를 내는 단계 없이 뒤집기부터 시작한다', () => {
    const before = stateOf({ me: [30], computer: [31, 32], floor: [20], deck: [21, 41, 42, 43], myPasses: 1 });
    const action: GameAction = { type: GAME_ACTION.PASS, side: SIDE.ME };
    const after = gameReducer(before, action);
    const steps = transitionSteps(before, after, action);
    expect(steps[0]?.kind).toBe(STEP_KIND.REVEAL);
    expect(announce(before, after, action, rivalCopy(RIVAL_ID.TIGER))).toContain(ANNOUNCE_COPY.passed);
  });

  it('손패가 없어도 폭탄패가 남았으면 고·스톱을 고를 수 있다', () => {
    const state = stateOf({
      me: [30],
      computer: [31, 32],
      floor: [29],
      deck: [20, 21, 22, 23],
      myCaptured: [0, 8, 28, 40, 4, 12],
      myPasses: 1,
    });
    expect(playMine(state, 30).phase).toBe(PHASE.DECIDE);
    expect(playMine({ ...state, passes: INITIAL_STATE.passes }, 30).phase).toBe(PHASE.OVER);
  });

  it('손패가 떨어져도 폭탄패가 남았으면 판이 끝나지 않고, 컴퓨터는 폭탄패를 낸다', () => {
    const state = stateOf({ turn: SIDE.COMPUTER, me: [30], computer: [], floor: [16], deck: [20, 21] });
    const waiting = { ...state, passes: { [SIDE.ME]: 0, [SIDE.COMPUTER]: 1 } };
    const action = turnAction(waiting, SIDE.COMPUTER, seeded);
    expect(action.type).toBe(GAME_ACTION.PASS);
    const passed = gameReducer(waiting, action);
    expect([passed.phase, passed.turn]).toEqual([PHASE.PLAY, SIDE.ME]);
    const over = playMine(passed, 30);
    expect(over.phase).toBe(PHASE.OVER);
    expect(over.result?.winner).toBeNull();
  });
});
