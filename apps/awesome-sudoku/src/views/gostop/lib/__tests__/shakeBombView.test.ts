import { CUT_IN_COPY } from '@views/gostop/config/copy';
import { GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { CUT_IN_POWER, STEP_KIND } from '@views/gostop/config/playback';
import { REACTION } from '@views/gostop/config/rival';
import { RIVAL_ID } from '@views/gostop/config/story';
import { announce } from '@views/gostop/lib/announce';
import { boardView } from '@views/gostop/lib/board';
import { moveHandFocus } from '@views/gostop/lib/focus';
import { passViewOf } from '@views/gostop/lib/passes';
import { collapseSteps, transitionSteps } from '@views/gostop/lib/playback';
import { rivalReaction } from '@views/gostop/lib/rival';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { isShownMine, passLabelOf, shakeReasonOf, shakeTagOf, shownLeadOf } from '@views/gostop/lib/shakeView';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameAction, GameState, Side } from '@views/gostop/model/types/gostop';
import { describe, expect, it } from 'vitest';

interface Parts {
  me?: number[];
  computer?: number[];
  floor?: number[];
  deck?: number[];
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
    captured: { [SIDE.ME]: [], [SIDE.COMPUTER]: [] },
  },
});

interface Transition {
  before: GameState;
  after: GameState;
  action: GameAction;
}

const run = (before: GameState, action: GameAction): Transition => ({
  before,
  after: gameReducer(before, action),
  action,
});

const stepsOf = ({ before, after, action }: Transition) => transitionSteps(before, after, action);

const shakeTurn = (): Transition =>
  run(stateOf({ me: [0, 1, 2, 30], computer: [31, 32], floor: [20], deck: [40, 41, 42, 43] }), {
    type: GAME_ACTION.PLAY,
    side: SIDE.ME,
    card: 0,
  });

const bombTurn = (): Transition =>
  run(stateOf({ me: [0, 1, 2, 30], computer: [31, 32], floor: [3, 20], deck: [40, 41, 42, 43] }), {
    type: GAME_ACTION.PLAY,
    side: SIDE.ME,
    card: 1,
  });

const passTurn = (floor: number[]): Transition =>
  run(stateOf({ me: [30], computer: [31, 32], floor, deck: [22, 41, 42, 43], myPasses: 2 }), {
    type: GAME_ACTION.PASS,
    side: SIDE.ME,
  });

describe('흔들기·폭탄 재생', () => {
  it('흔들기는 패를 내는 단계에서 컷인과 공개한 세 장을 함께 보인다', () => {
    const [play] = stepsOf(shakeTurn());
    expect(play?.kind).toBe(STEP_KIND.PLAY);
    expect(play?.cutIn).toEqual({
      label: CUT_IN_COPY.events[TURN_EVENT.SHAKE],
      tone: 'mine',
      power: CUT_IN_POWER.stop,
    });
    expect(play?.shown).toEqual({ side: SIDE.ME, cards: [0, 1, 2] });
    expect(play?.sound).toBe('shake');
  });

  it('폭탄은 가장 센 컷인으로 패를 내는 단계에 붙고, 모으기 단계에는 같은 컷인을 다시 달지 않는다', () => {
    const steps = stepsOf(bombTurn());
    expect(steps[0]?.cutIn?.power).toBe(CUT_IN_POWER.max);
    expect(steps[0]?.sound).toBe('bomb');
    expect(steps[0]?.shown).toBeUndefined();
    const labels = steps.flatMap((item) => (item.cutIn ? [item.cutIn.label] : []));
    expect(labels).toEqual([CUT_IN_COPY.events[TURN_EVENT.BOMB]]);
  });

  it('흔들기와 쪽이 함께 나면 흔들기는 내기 단계, 쪽은 모으기 단계에 뜬다', () => {
    const transition = run(stateOf({ me: [0, 1, 2, 30], computer: [31], floor: [20], deck: [3, 41, 42] }), {
      type: GAME_ACTION.PLAY,
      side: SIDE.ME,
      card: 0,
    });
    const steps = stepsOf(transition);
    expect(steps.find((item) => item.kind === STEP_KIND.PLAY)?.cutIn?.label).toBe('흔들기!');
    expect(steps.find((item) => item.kind === STEP_KIND.GATHER)?.cutIn?.label).toBe('쪽!');
  });

  it('reduced-motion으로 접어도 공개한 세 장과 흔들기 소리가 남는다', () => {
    const [collapsed] = collapseSteps(stepsOf(shakeTurn()));
    expect(collapsed?.shown?.cards).toEqual([0, 1, 2]);
    expect(collapsed?.sound).toBe('shake');
    expect(shownLeadOf(collapsed ?? null)?.side).toBe(SIDE.ME);
  });
});

describe('폭탄패 보기', () => {
  it('폭탄 차례 재생 중에는 새 폭탄패를 숨기고 마지막 단계에서 보인다', () => {
    const transition = bombTurn();
    const steps = stepsOf(transition);
    expect(passViewOf(transition.after, steps[0] ?? null).passes[SIDE.ME]).toBe(0);
    expect(passViewOf(transition.after, steps.at(-1) ?? null).passes[SIDE.ME]).toBe(2);
    expect(passViewOf(transition.after, null).passes[SIDE.ME]).toBe(2);
  });

  it('폭탄패를 내면 뒤집기 단계에서 한 장이 빠지며 사라지는 중으로 표시된다', () => {
    const transition = passTurn([20]);
    const [reveal, ...rest] = stepsOf(transition);
    expect(passViewOf(transition.after, reveal ?? null)).toEqual({
      passes: { [SIDE.ME]: 1, [SIDE.COMPUTER]: 0 },
      spendingPass: SIDE.ME,
    });
    expect(rest.every((item) => passViewOf(transition.after, item).spendingPass === null)).toBe(true);
  });

  it('폭탄패 차례에 고르는 동안에도 쓴 한 장은 빠진 채로 보인다', () => {
    const transition = passTurn([20, 21]);
    expect(transition.after.phase).toBe(PHASE.CHOOSE);
    expect(transition.after.passes[SIDE.ME]).toBe(2);
    expect(passViewOf(transition.after, null).passes[SIDE.ME]).toBe(1);
    expect(boardView(transition.after, null).passes[SIDE.ME]).toBe(1);
  });

  it('흔든 달은 보드 보기로 그대로 나간다', () => {
    expect(boardView(shakeTurn().after, null).shakes[SIDE.ME]).toEqual([1]);
  });
});

describe('흔들기 표시 문구', () => {
  it('흔든 횟수만큼 2배씩 곱한 배수를 보이고, 0번이면 표시하지 않는다', () => {
    expect(shakeTagOf(0)).toBeNull();
    expect(shakeTagOf(1)).toEqual({ times: 2, label: '흔들기 ×2' });
    expect(shakeTagOf(2)?.label).toBe('흔들기 ×4');
  });

  it('흔든 달과 폭탄패 접근 이름을 사람 말로 만든다', () => {
    expect(shakeReasonOf([1, 5])).toBe('1월·5월 흔듦');
    expect(passLabelOf(2)).toBe('폭탄패 내기, 2장 남음');
  });

  it('내가 공개한 패만 손패에서 흔들린다', () => {
    const shown = { side: SIDE.ME, cards: [0, 1, 2] };
    expect(isShownMine(shown, 1)).toBe(true);
    expect(isShownMine(shown, 30)).toBe(false);
    expect(isShownMine({ ...shown, side: SIDE.COMPUTER }, 1)).toBe(false);
    expect(isShownMine(null, 1)).toBe(false);
  });
});

const TIGER = rivalCopy(RIVAL_ID.TIGER);

describe('흔들기·폭탄 안내와 반응', () => {
  it('흔들기 안내에 공개한 세 장이, 폭탄 안내에 받은 폭탄패가 들어간다', () => {
    const shake = shakeTurn();
    expect(announce(shake.before, shake.after, shake.action, TIGER)).toContain('1월 광, 1월 홍단 띠, 1월 피 보여 줌.');
    const bomb = bombTurn();
    expect(announce(bomb.before, bomb.after, bomb.action, TIGER)).toContain('폭탄! ');
    expect(announce(bomb.before, bomb.after, bomb.action, TIGER)).toContain('폭탄패 2장 받음.');
  });

  it('폭탄패 안내는 뒤집은 패를 말한다', () => {
    const pass = passTurn([20]);
    expect(announce(pass.before, pass.after, pass.action, TIGER)).toContain('내가 폭탄패를 내고 6월 피 뒤집음.');
  });

  it('호 사장은 내 흔들기·폭탄에 싫은 기색을, 자기 흔들기·폭탄에 신난 기색을 보인다', () => {
    const shake = shakeTurn();
    const [play] = stepsOf(shake);
    expect(rivalReaction(shake.after, play ?? null, RIVAL_ID.TIGER).reaction).toBe(REACTION.MY_DOUBLE);
    expect(rivalReaction(shake.after, null, RIVAL_ID.TIGER).reaction).toBe(REACTION.MY_DOUBLE);
    const rivalShake = {
      ...shake.after,
      lastTurn: shake.after.lastTurn && { ...shake.after.lastTurn, side: SIDE.COMPUTER },
    };
    expect(rivalReaction(rivalShake, null, RIVAL_ID.TIGER).reaction).toBe(REACTION.RIVAL_DOUBLE);
  });
});

describe('손패 화살표 이동', () => {
  const listOf = (count: number): HTMLButtonElement[] => {
    const list = document.createElement('ul');
    const buttons = Array.from({ length: count }, () => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      item.append(button);
      list.append(item);
      return button;
    });
    document.body.append(list);
    return buttons;
  };

  const press = (key: string, target: HTMLButtonElement) =>
    moveHandFocus({ key, preventDefault: () => undefined, currentTarget: target });

  it('오른쪽·왼쪽 화살표로 손패와 폭탄패 사이를 오간다', () => {
    const [first, second] = listOf(2);
    if (!first) throw new Error('버튼이 없어요');
    if (!second) throw new Error('버튼이 없어요');
    press('ArrowRight', first);
    expect(document.activeElement).toBe(second);
    press('ArrowLeft', second);
    expect(document.activeElement).toBe(first);
    press('ArrowLeft', first);
    expect(document.activeElement).toBe(first);
  });
});
