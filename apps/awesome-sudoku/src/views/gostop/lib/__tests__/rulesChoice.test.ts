import { GUKJIN_ID, GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { GAME_ACTION, PHASE, SIDE, TURN_EVENT, WIN_KIND } from '@views/gostop/config/game';
import { cardArtOf } from '@views/gostop/lib/cardArt';
import { computerAction } from '@views/gostop/lib/computer';
import { betterGukjin, hasGukjin, isGukjinPi, withGukjin } from '@views/gostop/lib/gukjin';
import { transitionSteps } from '@views/gostop/lib/playback';
import { countPi, scoreOf, winResult } from '@views/gostop/lib/score';
import { canShake, stealPi } from '@views/gostop/lib/turn';
import { cardLabel } from '@views/gostop/lib/view';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameAction, GameState, Side, Table } from '@views/gostop/model/types/gostop';
import { describe, expect, it } from 'vitest';

interface TableParts {
  me?: number[];
  computer?: number[];
  floor?: number[];
  deck?: number[];
  myCaptured?: number[];
  rivalCaptured?: number[];
}

const tableOf = (parts: TableParts): Table => ({
  hands: { [SIDE.ME]: parts.me ?? [], [SIDE.COMPUTER]: parts.computer ?? [] },
  floor: parts.floor ?? [],
  deck: parts.deck ?? [],
  captured: { [SIDE.ME]: parts.myCaptured ?? [], [SIDE.COMPUTER]: parts.rivalCaptured ?? [] },
});

const playing = (parts: TableParts, extra: Partial<GameState> = {}): GameState => ({
  ...INITIAL_STATE,
  phase: PHASE.PLAY,
  table: tableOf(parts),
  ...extra,
});

const act = (state: GameState, action: GameAction): GameState => gameReducer(state, action);
const setGukjin = (state: GameState, side: Side, asPi: boolean): GameState =>
  act(state, { type: GAME_ACTION.GUKJIN, side, asPi });

const PLAIN_PI = [2, 3, 6, 7, 10, 11, 14, 15, 18, 19];
const THREE_GWANG = [0, 8, 28];
const HONG_DAN = [1, 5, 9];
const SIX_YEOL = [4, 12, 16, 20, 24, 29];

describe('국진을 열끗 또는 쌍피로', () => {
  it('열끗으로 두면 열끗 1장, 쌍피로 쓰면 피 2장으로 센다', () => {
    const asYeol = [...SIX_YEOL.slice(0, 4), GUKJIN_ID];
    expect(scoreOf(asYeol).yeol).toBe(1);
    expect(countPi(asYeol)).toBe(0);
    const asPi = withGukjin(asYeol, true);
    expect(asPi).toContain(GUKJIN_PI_ID);
    expect(scoreOf(asPi).yeol).toBe(0);
    expect(countPi(asPi)).toBe(2);
    expect(withGukjin(asPi, false)).toEqual(asYeol);
  });

  it('국진이 없으면 아무것도 바꾸지 않는다', () => {
    expect(hasGukjin(PLAIN_PI)).toBe(false);
    expect(withGukjin(PLAIN_PI, true)).toBe(PLAIN_PI);
    expect(betterGukjin(PLAIN_PI, true)).toBe(PLAIN_PI);
  });

  it('점수가 더 높은 쪽으로 두고, 같으면 컴퓨터만 쌍피로 둔다', () => {
    const piHeavy = [...PLAIN_PI.slice(0, 9), GUKJIN_ID];
    expect(isGukjinPi(betterGukjin(piHeavy, false))).toBe(true);
    const yeolHeavy = [...SIX_YEOL.slice(0, 4), GUKJIN_PI_ID];
    expect(isGukjinPi(betterGukjin(yeolHeavy, true))).toBe(false);
    const even = [GUKJIN_ID, 2];
    expect(betterGukjin(even, false)).toBe(even);
    expect(isGukjinPi(betterGukjin(even, true))).toBe(true);
  });

  it('쌍피로 쓴 국진은 같은 그림에 쌍피 이름으로 보이고, 상대가 뺏어 가지 못한다', () => {
    expect(cardArtOf(GUKJIN_PI_ID)).toEqual(cardArtOf(GUKJIN_ID));
    expect(cardLabel(GUKJIN_PI_ID)).toBe('9월 쌍피');
    expect(stealPi([GUKJIN_PI_ID], 1)).toEqual([]);
    expect(stealPi([GUKJIN_PI_ID, 2], 2)).toEqual([2]);
  });

  it('내 차례에만 바꿀 수 있고, 국진이 없으면 무시한다', () => {
    const state = playing({ me: [40], myCaptured: [GUKJIN_ID, 2], rivalCaptured: [3] });
    expect(setGukjin(state, SIDE.ME, true).table.captured[SIDE.ME]).toEqual([GUKJIN_PI_ID, 2]);
    expect(setGukjin(state, SIDE.COMPUTER, true)).toBe(state);
    expect(setGukjin({ ...state, turn: SIDE.COMPUTER }, SIDE.ME, true).table.captured[SIDE.ME]).toEqual([GUKJIN_ID, 2]);
    expect(setGukjin(state, SIDE.ME, false)).toBe(state);
  });

  it('차례가 끝날 때 쌍피로 써야 7점이 되면 쌍피로 바꿔 고·스톱을 묻는다', () => {
    const myCaptured = [...THREE_GWANG, ...HONG_DAN, ...PLAIN_PI.slice(0, 9), GUKJIN_ID];
    expect(scoreOf(myCaptured).total).toBe(6);
    const state = playing({ me: [20, 21], computer: [36, 37], deck: [24, 40, 41, 44], myCaptured });
    const next = act(state, { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 20 });
    expect(next.phase).toBe(PHASE.DECIDE);
    expect(next.table.captured[SIDE.ME]).toContain(GUKJIN_PI_ID);
    expect(scoreOf(next.table.captured[SIDE.ME]).total).toBe(8);
  });

  it('고·스톱을 부를 수 없는 동안에는 내가 골라 둔 쪽을 차례가 끝나도 그대로 둔다', () => {
    const myCaptured = [...SIX_YEOL.slice(0, 4), GUKJIN_PI_ID];
    expect(scoreOf(withGukjin(myCaptured, false)).total).toBeGreaterThan(scoreOf(myCaptured).total);
    const state = playing({ me: [21, 22], computer: [36, 37], deck: [25, 40, 41, 44], myCaptured });
    const next = act(state, { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 21 });
    expect(next.phase).toBe(PHASE.PLAY);
    expect(next.table.captured[SIDE.ME]).toContain(GUKJIN_PI_ID);
  });

  it('고·스톱 창에서 바꿔서 조건이 깨지면 바꾸지 않는다', () => {
    const myCaptured = [...THREE_GWANG, ...HONG_DAN, ...PLAIN_PI.slice(0, 9), GUKJIN_PI_ID];
    const deciding = playing({ me: [21], computer: [36], deck: [40, 41], myCaptured }, { phase: PHASE.DECIDE });
    expect(setGukjin(deciding, SIDE.ME, false)).toBe(deciding);
  });

  it('진 쪽의 국진은 골라 둔 대로 피박 판정에 센다', () => {
    const winner = [...PLAIN_PI, 22, 23, 26, 27, 30, 31];
    const loserPi = [34, 35, 38, 39, 42, 43];
    const resultWith = (gukjin: number) =>
      winResult(playing({ myCaptured: winner, rivalCaptured: [...loserPi, gukjin] }), SIDE.ME);
    expect(resultWith(GUKJIN_ID).baks).toContain('piBak');
    expect(resultWith(GUKJIN_PI_ID).baks).not.toContain('piBak');
  });

  it('이긴 쪽이 국진을 쌍피로 쓰면 멍따의 열끗 장수에서 빠진다', () => {
    const rest = [...THREE_GWANG, ...PLAIN_PI];
    const resultWith = (gukjin: number) =>
      winResult(playing({ myCaptured: [...SIX_YEOL, gukjin, ...rest], rivalCaptured: [44, 45, 46, 47] }), SIDE.ME);
    expect(resultWith(GUKJIN_ID).baks).toContain('meongTta');
    expect(resultWith(GUKJIN_PI_ID).baks).not.toContain('meongTta');
  });
});

describe('흔들기를 물어본다', () => {
  const SHAKEABLE: TableParts = { me: [0, 1, 2, 40], computer: [36, 37], floor: [20], deck: [24, 25, 26, 27] };

  it('손에 같은 달 3장이고 바닥에 없으면 흔들 수 있다', () => {
    const table = tableOf(SHAKEABLE);
    expect(canShake(table, SIDE.ME, 0, [])).toBe(true);
    expect(canShake(table, SIDE.ME, 40, [])).toBe(false);
    expect(canShake(table, SIDE.ME, 0, [1])).toBe(false);
    expect(canShake(tableOf({ ...SHAKEABLE, floor: [3] }), SIDE.ME, 0, [])).toBe(false);
  });

  it('흔들면 흔들기로 기록되고, 그냥 내면 기록되지 않는다', () => {
    const shaken = act(playing(SHAKEABLE), { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0, shake: true });
    expect(shaken.lastTurn?.events).toContain(TURN_EVENT.SHAKE);
    expect(shaken.shakes[SIDE.ME]).toEqual([1]);
    const plain = act(playing(SHAKEABLE), { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0, shake: false });
    expect(plain.lastTurn?.events).not.toContain(TURN_EVENT.SHAKE);
    expect(plain.lastTurn?.shown).toEqual([]);
    expect(plain.shakes[SIDE.ME]).toEqual([]);
    expect(canShake(plain.table, SIDE.ME, 1, plain.shakes[SIDE.ME])).toBe(false);
  });

  it('답이 없으면 지금까지처럼 흔든다', () => {
    const next = act(playing(SHAKEABLE), { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0 });
    expect(next.shakes[SIDE.ME]).toEqual([1]);
  });

  it('폭탄은 그냥 내기를 골라도 폭탄이다', () => {
    const bomb = playing({ ...SHAKEABLE, floor: [3] });
    const next = act(bomb, { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0, shake: false });
    expect(next.lastTurn?.events).toContain(TURN_EVENT.BOMB);
  });

  it('네 장을 한꺼번에 내면 흔들기와 폭탄을 함께 쳐서 4배가 된다', () => {
    const four = playing({ me: [0, 1, 2, 3, 40], computer: [36, 37], floor: [20], deck: [24, 25, 26, 27] });
    const next = act(four, { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0 });
    expect(next.shakes[SIDE.ME]).toEqual([1, 1]);
    const captured = { [SIDE.ME]: THREE_GWANG, [SIDE.COMPUTER]: [44] };
    const won = winResult({ ...next, table: { ...next.table, captured } }, SIDE.ME);
    expect(won.shakes).toBe(2);
    expect(won.points).toBe(won.base * 4);
  });
});

const ONLY_MINE = [
  [0, 1, 2, 3, 4, 8, 12, 16, 20, 24],
  [5, 9, 13, 17, 21, 25, 28, 32, 36, 40],
  [6, 10, 14, 18, 22, 26, 29, 33],
].flat();
const restOf = (used: readonly number[]): number[] =>
  Array.from({ length: 48 }, (_, id) => id).filter((id) => !used.includes(id));
const deckOf = (head: readonly number[]): number[] => [...head, ...restOf(head)];
const BOTH = Array.from({ length: 48 }, (_, id) => id);

const dealt = (deck: readonly number[], carry?: number): GameState =>
  act(INITIAL_STATE, { type: GAME_ACTION.DEAL, deck, carry });
const chongtong = (state: GameState, side: Side, claim: boolean): GameState =>
  act(state, { type: GAME_ACTION.CHONGTONG, side, claim });

describe('총통', () => {
  it('손에 같은 달 4장이 있으면 패를 돌리자마자 총통을 묻는다', () => {
    const state = dealt(deckOf(ONLY_MINE));
    expect(state.phase).toBe(PHASE.CHONGTONG);
    expect(state.turn).toBe(SIDE.ME);
    expect(act(state, { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0 })).toBe(state);
    expect(chongtong(state, SIDE.COMPUTER, true)).toBe(state);
  });

  it('총통으로 끝내면 10점으로 이기고 나가리 이월 배수만 곱한다', () => {
    const won = chongtong(dealt(deckOf(ONLY_MINE)), SIDE.ME, true);
    expect(won.phase).toBe(PHASE.OVER);
    expect(won.result).toMatchObject({ winner: SIDE.ME, base: 10, points: 10, baks: [], special: WIN_KIND.CHONGTONG });
    expect(chongtong(dealt(deckOf(ONLY_MINE), 2), SIDE.ME, true).result?.points).toBe(20);
  });

  it('그냥 치기를 고르면 내 차례로 판이 열린다', () => {
    const state = chongtong(dealt(deckOf(ONLY_MINE)), SIDE.ME, false);
    expect(state.phase).toBe(PHASE.PLAY);
    expect(state.turn).toBe(SIDE.ME);
    expect(state.table.hands[SIDE.ME]).toHaveLength(10);
  });

  it('둘 다 총통이면 선인 나에게 먼저 묻고, 내가 넘기면 컴퓨터가 총통으로 끝낸다', () => {
    const asked = dealt(BOTH);
    expect(asked.turn).toBe(SIDE.ME);
    expect(chongtong(asked, SIDE.ME, true).result?.winner).toBe(SIDE.ME);
    const passed = chongtong(asked, SIDE.ME, false);
    expect(passed.phase).toBe(PHASE.CHONGTONG);
    expect(passed.turn).toBe(SIDE.COMPUTER);
    const action = computerAction(passed, () => 0);
    expect(action).toEqual({ type: GAME_ACTION.CHONGTONG, side: SIDE.COMPUTER, claim: true });
    expect(act(passed, action).result).toMatchObject({ winner: SIDE.COMPUTER, special: WIN_KIND.CHONGTONG });
  });

  it('총통이 없으면 바로 판이 열린다', () => {
    const plain = [
      0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 2, 6, 10, 14, 18, 22, 26, 30,
    ];
    expect(dealt(deckOf(plain)).phase).toBe(PHASE.PLAY);
  });

  it('총통으로 끝내면 결과 단계만 재생하고, 넘기면 재생할 것이 없다', () => {
    const asked = dealt(deckOf(ONLY_MINE));
    const claim: GameAction = { type: GAME_ACTION.CHONGTONG, side: SIDE.ME, claim: true };
    const pass: GameAction = { type: GAME_ACTION.CHONGTONG, side: SIDE.ME, claim: false };
    expect(transitionSteps(asked, act(asked, claim), claim)).toHaveLength(1);
    expect(transitionSteps(asked, act(asked, pass), pass)).toEqual([]);
  });
});
