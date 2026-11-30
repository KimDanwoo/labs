import { GAME_ACTION, PHASE, SIDE, TURN_EVENT, WIN_KIND } from '@views/gostop/config/game';
import { INITIAL_WALLET, parseWallet, readyWallet, settleGame, settlementOf } from '@views/gostop/lib/money';
import { NO_PPUK } from '@views/gostop/lib/ppuk';
import { drawResult, winResult } from '@views/gostop/lib/score';
import { INITIAL_STORY, preparedTable } from '@views/gostop/lib/story';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameResult, GameState, PpukState, Table } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';
import { describe, expect, it } from 'vitest';

interface TableParts {
  me?: number[];
  computer?: number[];
  floor?: number[];
  deck?: number[];
  rivalCaptured?: number[];
}

const tableOf = (parts: TableParts): Table => ({
  hands: { [SIDE.ME]: parts.me ?? [], [SIDE.COMPUTER]: parts.computer ?? [] },
  floor: parts.floor ?? [],
  deck: parts.deck ?? [],
  captured: { [SIDE.ME]: [], [SIDE.COMPUTER]: parts.rivalCaptured ?? [] },
});

const playing = (parts: TableParts, extra: Partial<GameState> = {}): GameState => ({
  ...INITIAL_STATE,
  phase: PHASE.PLAY,
  table: tableOf(parts),
  ...extra,
});

const play = (state: GameState, side: GameState['turn'], card: number): GameState =>
  gameReducer(state, { type: GAME_ACTION.PLAY, side, card });

const TWO_PPUK_TABLE: TableParts = {
  me: [0, 4, 40],
  computer: [24, 36, 44],
  floor: [1, 5],
  deck: [2, 32, 6, 16, 17, 18],
};

const RIVAL_PI = [10, 11, 14];

describe('첫뻑과 연뻑', () => {
  it('첫 차례에 뻑이 나면 첫뻑으로 7점어치를 받고, 뻑 더미의 주인으로 기록된다', () => {
    const next = play(playing(TWO_PPUK_TABLE), SIDE.ME, 0);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.PPUK, TURN_EVENT.FIRST_PPUK]);
    expect(next.ppuk.bonus).toEqual({ [SIDE.ME]: 7, [SIDE.COMPUTER]: 0 });
    expect(next.ppuk.counts[SIDE.ME]).toBe(1);
    expect(next.ppuk.stacks).toEqual({ 1: SIDE.ME });
    expect(next.table.floor).toEqual([1, 5, 0, 2]);
  });

  it('첫뻑 바로 다음 내 차례에 또 뻑이면 연뻑으로 14점어치를 더 받는다', () => {
    const afterFirst = play(playing(TWO_PPUK_TABLE), SIDE.ME, 0);
    const afterRival = play(afterFirst, SIDE.COMPUTER, 24);
    const next = play(afterRival, SIDE.ME, 4);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.PPUK, TURN_EVENT.CHAIN_PPUK]);
    expect(next.ppuk.bonus[SIDE.ME]).toBe(21);
    expect(next.ppuk.stacks).toEqual({ 1: SIDE.ME, 2: SIDE.ME });
  });

  it('첫 차례가 아닌 뻑은 보너스가 없다', () => {
    const ppuk: PpukState = { ...NO_PPUK, turns: { [SIDE.ME]: 1, [SIDE.COMPUTER]: 1 } };
    const next = play(playing(TWO_PPUK_TABLE, { ppuk }), SIDE.ME, 0);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.PPUK]);
    expect(next.ppuk.bonus[SIDE.ME]).toBe(0);
    expect(next.ppuk.counts[SIDE.ME]).toBe(1);
  });
});

describe('쓰리뻑', () => {
  const twice: PpukState = {
    ...NO_PPUK,
    counts: { [SIDE.ME]: 2, [SIDE.COMPUTER]: 0 },
    turns: { [SIDE.ME]: 5, [SIDE.COMPUTER]: 5 },
  };

  it('세 번째 뻑이면 그 자리에서 7점으로 이기고 배수는 붙지 않는다', () => {
    const shaken = { [SIDE.ME]: [7], [SIDE.COMPUTER]: [] };
    const next = play(playing(TWO_PPUK_TABLE, { ppuk: twice, shakes: shaken }), SIDE.ME, 0);
    expect(next.phase).toBe(PHASE.OVER);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.PPUK, TURN_EVENT.THREE_PPUK]);
    expect(next.result).toMatchObject({
      winner: SIDE.ME,
      base: 7,
      points: 7,
      shakes: 0,
      baks: [],
      special: WIN_KIND.THREE_PPUK,
    });
  });

  it('나가리 이월 배수는 쓰리뻑에도 곱한다', () => {
    const next = play(playing(TWO_PPUK_TABLE, { ppuk: twice, carry: 2 }), SIDE.ME, 0);
    expect(next.result?.points).toBe(14);
  });

  it('상대가 두 번 싼 것은 내 뻑 횟수와 따로 센다', () => {
    const rivalTwice: PpukState = { ...twice, counts: { [SIDE.ME]: 0, [SIDE.COMPUTER]: 2 } };
    const next = play(playing(TWO_PPUK_TABLE, { ppuk: rivalTwice }), SIDE.ME, 0);
    expect(next.phase).toBe(PHASE.PLAY);
    expect(next.ppuk.counts).toEqual({ [SIDE.ME]: 1, [SIDE.COMPUTER]: 2 });
  });
});

describe('뻑 먹기와 자뻑', () => {
  const STACKED: TableParts = {
    me: [3, 40],
    computer: [24, 36],
    floor: [0, 1, 2],
    deck: [20, 16, 17, 18],
    rivalCaptured: RIVAL_PI,
  };
  const stackedBy = (owner: GameState['turn']): PpukState => ({ ...NO_PPUK, stacks: { 1: owner } });

  it('내가 싼 뻑을 내가 먹으면 상대 피 2장을 가져온다', () => {
    const next = play(playing(STACKED, { ppuk: stackedBy(SIDE.ME) }), SIDE.ME, 3);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.COLLECT, TURN_EVENT.JA_PPUK]);
    expect(next.lastTurn?.stolen).toHaveLength(2);
    expect(next.table.captured[SIDE.COMPUTER]).toHaveLength(1);
    expect(next.ppuk.stacks).toEqual({});
  });

  it('상대가 싼 뻑을 먹으면 피 1장이다', () => {
    const next = play(playing(STACKED, { ppuk: stackedBy(SIDE.COMPUTER) }), SIDE.ME, 3);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.COLLECT]);
    expect(next.lastTurn?.stolen).toHaveLength(1);
    expect(next.ppuk.stacks).toEqual({});
  });

  it('처음부터 바닥에 깔린 세 장은 주인이 없어 피 1장이다', () => {
    const next = play(playing(STACKED), SIDE.ME, 3);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.COLLECT]);
    expect(next.lastTurn?.stolen).toHaveLength(1);
  });
});

const GWANG_WIN = [0, 8, 28, 40, 44];

describe('나가리 이월 배수', () => {
  const captured = { [SIDE.ME]: GWANG_WIN, [SIDE.COMPUTER]: [45] };
  const stateWith = (carry: number): GameState => ({
    ...INITIAL_STATE,
    table: { ...INITIAL_STATE.table, captured },
    carry,
  });

  it('이월 배수만큼 최종 점수가 곱해진다', () => {
    const plain = winResult(stateWith(1), SIDE.ME);
    expect(plain.carry).toBe(1);
    expect(winResult(stateWith(2), SIDE.ME).points).toBe(plain.points * 2);
    expect(winResult(stateWith(8), SIDE.ME)).toMatchObject({ points: plain.points * 8, carry: 8 });
  });

  it('패를 돌릴 때 받은 배수를 판에 걸고, 모르는 값이면 1배로 둔다', () => {
    const deck = Array.from({ length: 48 }, (_, id) => id);
    expect(gameReducer(INITIAL_STATE, { type: GAME_ACTION.DEAL, deck, carry: 4 }).carry).toBe(4);
    expect(gameReducer(INITIAL_STATE, { type: GAME_ACTION.DEAL, deck, carry: 3 }).carry).toBe(1);
    expect(gameReducer(INITIAL_STATE, { type: GAME_ACTION.DEAL, deck }).carry).toBe(1);
  });

  it('나가리 결과는 그 판의 배수와 뻑 보너스를 들고 있다', () => {
    const ppuk: PpukState = { ...NO_PPUK, bonus: { [SIDE.ME]: 7, [SIDE.COMPUTER]: 0 } };
    expect(drawResult({ ...stateWith(2), ppuk })).toMatchObject({
      winner: null,
      points: 0,
      carry: 2,
      bonus: { [SIDE.ME]: 7, [SIDE.COMPUTER]: 0 },
    });
  });
});

const NO_BONUS = { [SIDE.ME]: 0, [SIDE.COMPUTER]: 0 };

const resultOf = (parts: Partial<GameResult>): GameResult => ({
  winner: SIDE.ME,
  base: 10,
  goCount: 0,
  baks: [],
  shakes: 0,
  points: 10,
  carry: 1,
  bonus: NO_BONUS,
  special: null,
  ...parts,
});

const walletOf = (parts: Partial<Wallet> = {}): Wallet => ({
  ...INITIAL_WALLET,
  money: { [SIDE.ME]: 1_000_000, [SIDE.COMPUTER]: 1_000_000 },
  stake: 100,
  ...parts,
});

describe('뻑 보너스 정산', () => {
  it('이긴 점수에 양쪽 뻑 보너스의 차이를 더해 한 번에 정산한다', () => {
    const mine = resultOf({ bonus: { [SIDE.ME]: 7, [SIDE.COMPUTER]: 0 } });
    expect(settlementOf(walletOf(), mine)).toMatchObject({ winner: SIDE.ME, points: 17, amount: 1700 });
  });

  it('진 쪽의 뻑 보너스가 더 크면 돈은 진 쪽이 받는다', () => {
    const result = resultOf({ bonus: { [SIDE.ME]: 0, [SIDE.COMPUTER]: 21 } });
    expect(settlementOf(walletOf(), result)).toMatchObject({ winner: SIDE.COMPUTER, points: 11, amount: 1100 });
  });

  it('나가리여도 뻑 보너스는 정산한다', () => {
    const draw = resultOf({ winner: null, base: 0, points: 0, bonus: { [SIDE.ME]: 7, [SIDE.COMPUTER]: 0 } });
    const settled = settleGame(walletOf(), 'game-1', draw);
    expect(settled.money).toEqual({ [SIDE.ME]: 1_000_700, [SIDE.COMPUTER]: 999_300 });
  });

  it('보너스가 서로 같고 나가리면 오가는 돈이 없다', () => {
    const draw = resultOf({ winner: null, base: 0, points: 0, bonus: { [SIDE.ME]: 7, [SIDE.COMPUTER]: 7 } });
    expect(settlementOf(walletOf(), draw)).toMatchObject({ winner: null, points: 0, amount: 0 });
  });

  it('보너스를 더해도 진 쪽이 가진 만큼까지만 받는다', () => {
    const wallet = walletOf({ money: { [SIDE.ME]: 1_000_000, [SIDE.COMPUTER]: 500 } });
    const result = resultOf({ bonus: { [SIDE.ME]: 7, [SIDE.COMPUTER]: 0 } });
    expect(settlementOf(wallet, result)).toMatchObject({ amount: 500, isAllIn: true });
  });
});

describe('이월 배수 저장', () => {
  const draw = resultOf({ winner: null, base: 0, points: 0 });

  it('나가리면 다음 판 배수가 2배씩 쌓이고 8배에서 멈춘다', () => {
    expect(settleGame(walletOf(), 'a', draw).carry).toBe(2);
    expect(settleGame(walletOf({ carry: 2 }), 'b', resultOf({ ...draw, carry: 2 })).carry).toBe(4);
    expect(settleGame(walletOf({ carry: 8 }), 'c', resultOf({ ...draw, carry: 8 })).carry).toBe(8);
  });

  it('승패가 나면 1배로 돌아간다', () => {
    expect(settleGame(walletOf({ carry: 4 }), 'a', resultOf({ carry: 4 })).carry).toBe(1);
  });

  it('저장값의 배수를 검증하고, 없거나 모르는 값이면 1배로 둔다', () => {
    const stored = { ...walletOf(), carry: 4 };
    expect(parseWallet(JSON.parse(JSON.stringify(stored))).carry).toBe(4);
    expect(parseWallet({ ...stored, carry: 3 }).carry).toBe(1);
    expect(parseWallet({ ...stored, carry: '2' }).carry).toBe(1);
    const legacy = Object.fromEntries(Object.entries(stored).filter(([key]) => key !== 'carry'));
    expect(parseWallet(legacy)).toMatchObject({ carry: 1, money: stored.money });
  });

  it('머니가 바닥나 다시 채우면 1배로 돌아간다', () => {
    const broke = walletOf({ carry: 4, money: { [SIDE.ME]: 0, [SIDE.COMPUTER]: 1000 } });
    expect(readyWallet(broke).carry).toBe(1);
    expect(readyWallet(walletOf({ carry: 4 })).carry).toBe(4);
  });

  it('새 상대가 앉으면 1배로 돌아간다', () => {
    expect(preparedTable(INITIAL_STORY, walletOf({ carry: 4 })).wallet.carry).toBe(1);
  });
});
