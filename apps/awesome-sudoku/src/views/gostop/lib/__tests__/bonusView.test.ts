import { BONUS_CARDS, FULL_DECK_IDS, FULL_DECK_SIZE, GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { CUT_IN_COPY } from '@views/gostop/config/copy';
import { GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { FLIGHT_ORIGIN, STEP_KIND } from '@views/gostop/config/playback';
import { REACTION } from '@views/gostop/config/rival';
import { RIVAL_ID } from '@views/gostop/config/story';
import { announce } from '@views/gostop/lib/announce';
import { monthTagOf, piTagOf } from '@views/gostop/lib/cardArt';
import { shownEventsOf } from '@views/gostop/lib/eventView';
import { flightPlanOf } from '@views/gostop/lib/flight';
import { collapseSteps, transitionSteps } from '@views/gostop/lib/playback';
import { rivalReaction } from '@views/gostop/lib/rival';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { handCardState, hasBonusIn } from '@views/gostop/lib/view';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameAction, GameState, Table } from '@views/gostop/model/types/gostop';
import type { PlaybackStep } from '@views/gostop/model/types/playback';
import { describe, expect, it } from 'vitest';

const [SSANG_A, SSANG_B, THREE] = BONUS_CARDS.map((card) => card.id) as [number, number, number];
const TIGER = rivalCopy(RIVAL_ID.TIGER);
const BONUS_CUT_IN = CUT_IN_COPY.events[TURN_EVENT.BONUS];

interface TableParts {
  me: number[];
  computer: number[];
  floor: number[];
  deck: number[];
  myCaptured?: number[];
  rivalCaptured?: number[];
}

function fullTable(parts: TableParts): Table {
  const used = new Set([
    ...parts.me,
    ...parts.computer,
    ...parts.floor,
    ...parts.deck,
    ...(parts.myCaptured ?? []),
    ...(parts.rivalCaptured ?? []),
  ]);
  return {
    hands: { [SIDE.ME]: parts.me, [SIDE.COMPUTER]: parts.computer },
    floor: parts.floor,
    deck: [...parts.deck, ...FULL_DECK_IDS.filter((id) => !used.has(id))],
    captured: { [SIDE.ME]: parts.myCaptured ?? [], [SIDE.COMPUTER]: parts.rivalCaptured ?? [] },
  };
}

const playingOf = (parts: TableParts, turn: GameState['turn'] = SIDE.ME): GameState => ({
  ...INITIAL_STATE,
  phase: PHASE.PLAY,
  turn,
  table: fullTable(parts),
});

const idsOf = (step: PlaybackStep): number[] => {
  const { hands, floor, deck, captured } = step.table;
  const revealed = step.revealed === null ? [] : [step.revealed];
  return [...hands.me, ...hands.computer, ...floor, ...deck, ...captured.me, ...captured.computer, ...revealed];
};

function expectWholeDeck(steps: readonly PlaybackStep[]) {
  steps.forEach((step) => {
    const ids = idsOf(step);
    expect(ids).toHaveLength(FULL_DECK_SIZE);
    expect(new Set(ids).size).toBe(FULL_DECK_SIZE);
  });
}

function run(prev: GameState, action: GameAction) {
  const next = gameReducer(prev, action);
  return { next, steps: transitionSteps(prev, next, action) };
}

const play = (state: GameState, card: number): GameAction => ({ type: GAME_ACTION.PLAY, side: state.turn, card });

describe('보너스패 표시', () => {
  it('보너스패에는 달 숫자가 없고, 피 장수 표시는 쌍피 ×2·쓰리피 ×3이다', () => {
    expect(monthTagOf(SSANG_A)).toBeNull();
    expect(monthTagOf(THREE)).toBeNull();
    expect(monthTagOf(5)).toBe('2');
    expect(piTagOf(SSANG_A)?.text).toBe('×2');
    expect(piTagOf(SSANG_B)?.text).toBe('×2');
    expect(piTagOf(THREE)?.text).toBe('×3');
  });

  it('가장 작은 먹은 패에서도 보너스패·국진 쌍피는 장수를 보이고, 일반 쌍피는 그림으로 둔다', () => {
    expect(piTagOf(THREE)?.isShownMini).toBe(true);
    expect(piTagOf(SSANG_A)?.isShownMini).toBe(true);
    expect(piTagOf(GUKJIN_PI_ID)?.isShownMini).toBe(true);
    expect(piTagOf(41)).toEqual({ text: '×2', isShownMini: false });
    expect(piTagOf(3)).toBeNull();
    expect(piTagOf(0)).toBeNull();
  });

  it('내 차례의 손패 보너스패는 짝이 없어도 따로 강조한다', () => {
    expect(handCardState(true, false, true)).toBe('bonus');
    expect(handCardState(false, false, true)).toBe('waiting');
    expect(handCardState(true, true, false)).toBe('match');
    expect(hasBonusIn([0, THREE])).toBe(true);
    expect(hasBonusIn([0, 1])).toBe(false);
  });

  it('보너스는 컷인·안내 순서에서 다른 이벤트보다 뒤에 온다', () => {
    expect(shownEventsOf([TURN_EVENT.BONUS, TURN_EVENT.JJOK])).toEqual([TURN_EVENT.JJOK, TURN_EVENT.BONUS]);
    expect(shownEventsOf([TURN_EVENT.BONUS, TURN_EVENT.FIRST_PPUK])).toEqual([TURN_EVENT.FIRST_PPUK, TURN_EVENT.BONUS]);
  });
});

describe('손에서 낸 보너스패 재생', () => {
  const prev = playingOf({ me: [SSANG_A, 0, 20], computer: [44, 45], floor: [8], deck: [12], rivalCaptured: [3] });

  it('얻기 → 상대 피 뺏기 → 한 장 받기 순으로, 바닥에는 놓지 않는다', () => {
    const { next, steps } = run(prev, play(prev, SSANG_A));
    expect(steps.map((step) => step.kind)).toEqual([STEP_KIND.BONUS, STEP_KIND.STEAL, STEP_KIND.DRAW]);
    const [take, steal] = steps as [PlaybackStep, PlaybackStep];
    expect(take.table.floor).toEqual([8]);
    expect(take.table.hands.me).not.toContain(SSANG_A);
    expect(take.table.captured.me).toContain(SSANG_A);
    expect(take.table.captured.computer).toContain(3);
    expect(take.cutIn?.label).toBe(BONUS_CUT_IN);
    expect(take.sound).toBe('bonus');
    expect(steal.table.captured.me).toContain(3);
    expect(steal.table.hands.me).not.toContain(12);
    expect(steps.at(-1)?.table).toBe(next.table);
    expect(next.table.hands.me).toContain(12);
    expect(next.turn).toBe(SIDE.ME);
    expectWholeDeck(steps);
  });

  it('뺏을 피가 없으면 뺏기 단계를 건너뛴다', () => {
    const bare = playingOf({ me: [THREE, 0], computer: [44], floor: [8], deck: [12] });
    const { steps } = run(bare, play(bare, THREE));
    expect(steps.map((step) => step.kind)).toEqual([STEP_KIND.BONUS, STEP_KIND.DRAW]);
    expectWholeDeck(steps);
  });

  it('상대가 손에서 낸 보너스패는 상대 손 쪽에서 날아온다', () => {
    const rivalTurn = playingOf({ me: [0, 20], computer: [SSANG_B, 44], floor: [8], deck: [12] }, SIDE.COMPUTER);
    const { steps } = run(rivalTurn, play(rivalTurn, SSANG_B));
    expect(flightPlanOf(steps[0] ?? null, 1, false)?.origin).toBe(FLIGHT_ORIGIN.COMPUTER);
  });

  it('reduced-motion이면 한 단계로 접히고 보너스 컷인이 남는다', () => {
    const { next, steps } = run(prev, play(prev, SSANG_A));
    const [collapsed] = collapseSteps(steps);
    expect(collapsed?.table).toBe(next.table);
    expect(collapsed?.cutIn?.label).toBe(BONUS_CUT_IN);
  });
});

describe('더미에서 뒤집힌 보너스패 재생', () => {
  it('보너스패가 연달아 나오면 장마다 뒤집어 보이고 먹은 패로 옮긴 뒤 다음 패를 뒤집는다', () => {
    const prev = playingOf({
      me: [0, 20],
      computer: [44, 45],
      floor: [1, 40],
      deck: [SSANG_B, THREE, 9],
      rivalCaptured: [7, 11],
    });
    const { next, steps } = run(prev, play(prev, 0));
    expect(steps.map((step) => step.kind).slice(0, 6)).toEqual([
      STEP_KIND.PLAY,
      STEP_KIND.BONUS_FLIP,
      STEP_KIND.BONUS,
      STEP_KIND.BONUS_FLIP,
      STEP_KIND.BONUS,
      STEP_KIND.REVEAL,
    ]);
    expect(steps[1]?.revealed).toBe(SSANG_B);
    expect(steps[2]?.table.captured.me).toContain(SSANG_B);
    expect(steps[3]?.revealed).toBe(THREE);
    expect(steps[5]?.revealed).toBe(9);
    expect(steps.filter((step) => step.cutIn?.label === BONUS_CUT_IN)).toHaveLength(2);
    expect(steps.some((step) => step.kind === STEP_KIND.STEAL)).toBe(true);
    const gather = steps.find((step) => step.kind === STEP_KIND.GATHER);
    expect(gather?.cutIn?.label ?? '').not.toContain(BONUS_CUT_IN);
    expect(steps.at(-1)?.table).toBe(next.table);
    expectWholeDeck(steps);
  });

  it('아무것도 못 먹어도 보너스패로 뺏은 피는 뺏기 단계로 보인다', () => {
    const prev = playingOf({ me: [0, 20], computer: [44, 45], floor: [40], deck: [THREE, 9], rivalCaptured: [7] });
    const { next, steps } = run(prev, play(prev, 0));
    expect(next.lastTurn?.taken).toEqual([]);
    expect(steps.at(-1)?.kind).toBe(STEP_KIND.STEAL);
    expect(steps.at(-1)?.table).toBe(next.table);
    expectWholeDeck(steps);
  });

  it('뒤집은 패로 바닥 두 장을 고를 때도 보너스 단계는 한 번만 재생한다', () => {
    const prev = playingOf({ me: [0, 20], computer: [44, 45], floor: [8, 10], deck: [SSANG_A, 11] });
    const asked = run(prev, play(prev, 0));
    expect(asked.next.phase).toBe(PHASE.CHOOSE);
    expect(asked.steps.map((step) => step.kind)).toEqual([
      STEP_KIND.PLAY,
      STEP_KIND.BONUS_FLIP,
      STEP_KIND.BONUS,
      STEP_KIND.REVEAL,
      STEP_KIND.ASK,
    ]);
    const chosen = run(asked.next, { type: GAME_ACTION.CHOOSE, side: SIDE.ME, pick: 8 });
    expect(chosen.steps[0]?.kind).toBe(STEP_KIND.LAND);
    expect(chosen.steps.some((step) => step.kind === STEP_KIND.BONUS)).toBe(false);
    expect(chosen.steps.at(-1)?.table).toBe(chosen.next.table);
    expectWholeDeck([...asked.steps, ...chosen.steps]);
  });
});

describe('딜 직후 바닥 보너스패', () => {
  const me = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36];
  const computer = [1, 5, 9, 13, 17, 21, 25, 29, 33, 37];
  const floor = [SSANG_A, 2, 6, 10, 14, 18, 22, 26];
  const used = new Set([...me, ...computer, ...floor]);
  const deck = [...me, ...computer, ...floor, ...FULL_DECK_IDS.filter((id) => !used.has(id))];
  const action: GameAction = { type: GAME_ACTION.DEAL, deck };

  it('깔린 판을 먼저 보여 주고, 선인 내가 보너스패를 가져가는 단계를 잇는다', () => {
    const { next, steps } = run(INITIAL_STATE, action);
    expect(steps.map((step) => step.kind)).toEqual([STEP_KIND.DEAL, STEP_KIND.BONUS]);
    expect(steps[0]?.table.floor).toContain(SSANG_A);
    expect(steps[1]?.side).toBe(SIDE.ME);
    expect(steps[1]?.cutIn?.label).toBe(BONUS_CUT_IN);
    expect(steps.at(-1)?.table).toBe(next.table);
    expect(next.table.captured.me).toEqual([SSANG_A]);
    expectWholeDeck(steps);
  });

  it('안내 문장으로도 선이 가져갔다고 알린다', () => {
    const next = gameReducer(INITIAL_STATE, action);
    expect(announce(INITIAL_STATE, next, action, TIGER)).toContain('보너스패는 선이라 내가 가져왔어요');
  });
});

describe('보너스패 안내·반응', () => {
  it('손에서 내면 얻은 패·뺏은 피·받은 패와 내 차례가 이어짐을 읽고, 바닥에 뒀다고 하지 않는다', () => {
    const prev = playingOf({ me: [SSANG_A, 0, 20], computer: [44, 45], floor: [8], deck: [12], rivalCaptured: [3] });
    const action = play(prev, SSANG_A);
    const next = gameReducer(prev, action);
    const line = announce(prev, next, action, TIGER);
    expect(line).toContain('보너스 쌍피 얻음.');
    expect(line).toContain('피를 뺏음 1장.');
    expect(line).toContain('더미에서 한 장 더 받음.');
    expect(line).toContain('내 차례가 이어져요.');
    expect(line).not.toContain('바닥에 둠');
  });

  it('뒤집혀 나온 보너스패도 얻은 패 이름을 읽는다', () => {
    const prev = playingOf({ me: [0, 20], computer: [44, 45], floor: [40], deck: [THREE, 9], rivalCaptured: [7] });
    const action = play(prev, 0);
    const line = announce(prev, gameReducer(prev, action), action, TIGER);
    expect(line).toContain('보너스 쓰리피 얻음.');
    expect(line).not.toContain('보너스패!');
  });

  it('보너스 단계에서 상대는 흔들기 반응 대신 보너스 반응을 한다', () => {
    const rivalTurn = playingOf({ me: [0, 20], computer: [SSANG_B, 44], floor: [8], deck: [12] }, SIDE.COMPUTER);
    const rivalAction = play(rivalTurn, SSANG_B);
    const rivalNext = gameReducer(rivalTurn, rivalAction);
    const [rivalTake] = transitionSteps(rivalTurn, rivalNext, rivalAction);
    expect(rivalReaction(rivalNext, rivalTake ?? null, RIVAL_ID.TIGER).reaction).toBe(REACTION.RIVAL_BONUS);

    const mine = playingOf({ me: [THREE, 0], computer: [44], floor: [8], deck: [12] });
    const myAction = play(mine, THREE);
    const myNext = gameReducer(mine, myAction);
    const [myTake] = transitionSteps(mine, myNext, myAction);
    expect(rivalReaction(myNext, myTake ?? null, RIVAL_ID.TIGER).reaction).toBe(REACTION.MY_BONUS);

    const robbed = playingOf({ me: [THREE, 0], computer: [44], floor: [8], deck: [12], rivalCaptured: [3] });
    const robAction = play(robbed, THREE);
    const robNext = gameReducer(robbed, robAction);
    const [robTake] = transitionSteps(robbed, robNext, robAction);
    expect(rivalReaction(robNext, robTake ?? null, RIVAL_ID.TIGER).reaction).toBe(REACTION.ROBBED);
  });
});
