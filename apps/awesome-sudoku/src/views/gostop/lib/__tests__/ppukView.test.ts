import { GAME_ACTION, PHASE, SIDE, TURN_EVENT, WIN_KIND } from '@views/gostop/config/game';
import { CUT_IN_POWER } from '@views/gostop/config/playback';
import { REACTION } from '@views/gostop/config/rival';
import { RIVAL_ID } from '@views/gostop/config/story';
import { announce } from '@views/gostop/lib/announce';
import { carryLabelOf, nextCarryOfWallet, tableCarryLine, tableCarryOf } from '@views/gostop/lib/carryView';
import { eventLineOf, eventPowerOf, isRewardedPpuk, shownEventsOf } from '@views/gostop/lib/eventView';
import { INITIAL_WALLET, settlementOf } from '@views/gostop/lib/money';
import { turnSteps } from '@views/gostop/lib/playback';
import { rivalReaction } from '@views/gostop/lib/rival';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import {
  bonusLinesOf,
  hasMultiplierOf,
  isLedgerShown,
  netFormulaOf,
  ppukBonusLine,
  resultCaptionOf,
  stopCappedNote,
  stopMoneyOf,
} from '@views/gostop/lib/settleView';
import { stackOwnerLabel, stackOwnerOf } from '@views/gostop/lib/stackView';
import { stopPreviewOf } from '@views/gostop/lib/stopPreview';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameResult, GameState, Side } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';
import { describe, expect, it } from 'vitest';

const TIGER = rivalCopy(RIVAL_ID.TIGER);
const NO_BONUS = { [SIDE.ME]: 0, [SIDE.COMPUTER]: 0 };
const RICH = 1_000_000;

const resultOf = (extra: Partial<GameResult> = {}): GameResult => ({
  winner: SIDE.ME,
  base: 15,
  goCount: 0,
  baks: [],
  shakes: 0,
  points: 15,
  carry: 1,
  bonus: NO_BONUS,
  special: null,
  ...extra,
});

const bonusOf = (me: number, computer: number): Record<Side, number> => ({ [SIDE.ME]: me, [SIDE.COMPUTER]: computer });

const walletOf = (extra: Partial<Wallet> = {}): Wallet => ({
  ...INITIAL_WALLET,
  money: { [SIDE.ME]: RICH, [SIDE.COMPUTER]: RICH },
  stake: 100,
  ...extra,
});

const FIRST_PPUK_TABLE = {
  hands: { [SIDE.ME]: [0, 4, 40], [SIDE.COMPUTER]: [24, 36, 44] },
  floor: [1, 5],
  deck: [2, 32, 6, 16, 17, 18],
  captured: { [SIDE.ME]: [], [SIDE.COMPUTER]: [] },
};

const playing = (extra: Partial<GameState> = {}): GameState => ({
  ...INITIAL_STATE,
  phase: PHASE.PLAY,
  table: FIRST_PPUK_TABLE,
  ...extra,
});

const playFirst = (state: GameState): GameState =>
  gameReducer(state, { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0 });

describe('뻑 이벤트 표시 순서', () => {
  it('첫뻑·연뻑·쓰리뻑이 있으면 그냥 뻑은 숨긴다', () => {
    expect(shownEventsOf([TURN_EVENT.PPUK, TURN_EVENT.FIRST_PPUK])).toEqual([TURN_EVENT.FIRST_PPUK]);
    expect(shownEventsOf([TURN_EVENT.PPUK, TURN_EVENT.CHAIN_PPUK])).toEqual([TURN_EVENT.CHAIN_PPUK]);
    expect(shownEventsOf([TURN_EVENT.PPUK, TURN_EVENT.THREE_PPUK])).toEqual([TURN_EVENT.THREE_PPUK]);
    expect(shownEventsOf([TURN_EVENT.PPUK])).toEqual([TURN_EVENT.PPUK]);
  });

  it('자뻑이 있으면 뻑 먹기를 숨기고, 두 번 겹쳐도 한 번만 보이며 다른 이벤트보다 앞선다', () => {
    const events = [TURN_EVENT.COLLECT, TURN_EVENT.SWEEP, TURN_EVENT.JA_PPUK, TURN_EVENT.JA_PPUK];
    expect(shownEventsOf(events)).toEqual([TURN_EVENT.JA_PPUK, TURN_EVENT.SWEEP]);
    expect(shownEventsOf([TURN_EVENT.COLLECT, TURN_EVENT.JJOK])).toEqual([TURN_EVENT.COLLECT, TURN_EVENT.JJOK]);
  });

  it('쓰리뻑·연뻑은 컷인을 가장 세게, 첫뻑·자뻑은 한 단계 세게 보인다', () => {
    expect(eventPowerOf([TURN_EVENT.THREE_PPUK])).toBe(CUT_IN_POWER.max);
    expect(eventPowerOf([TURN_EVENT.CHAIN_PPUK])).toBe(CUT_IN_POWER.max);
    expect(eventPowerOf([TURN_EVENT.FIRST_PPUK])).toBe(CUT_IN_POWER.stop);
    expect(eventPowerOf([TURN_EVENT.JA_PPUK])).toBe(CUT_IN_POWER.stop);
    expect(eventPowerOf([TURN_EVENT.JJOK])).toBe(CUT_IN_POWER.min);
  });

  it('안내 문장은 보상 이벤트에 정산 설명을 붙인다', () => {
    expect(eventLineOf([TURN_EVENT.PPUK, TURN_EVENT.FIRST_PPUK])).toBe('첫뻑! 7점어치는 판이 끝나면 정산해요.');
    expect(eventLineOf([TURN_EVENT.PPUK, TURN_EVENT.CHAIN_PPUK])).toBe('연뻑! 14점어치를 더 정산해요.');
    expect(eventLineOf([TURN_EVENT.PPUK, TURN_EVENT.THREE_PPUK])).toBe('쓰리뻑! 뻑 3번으로 바로 이겨요.');
    expect(eventLineOf([TURN_EVENT.COLLECT, TURN_EVENT.JA_PPUK])).toBe('자뻑!');
  });

  it('첫 차례 뻑은 컷인에 "첫뻑!"만 나오고 안내 문장도 첫뻑을 알린다', () => {
    const prev = playing();
    const next = playFirst(prev);
    const report = next.lastTurn;
    if (!report) throw new Error('no report');
    const labels = turnSteps(prev.table, report, next.table).flatMap((step) => (step.cutIn ? [step.cutIn.label] : []));
    expect(labels).toEqual(['첫뻑!']);
    const line = announce(prev, next, { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 0 }, TIGER);
    expect(line).toContain('첫뻑! 7점어치는 판이 끝나면 정산해요.');
    expect(line).not.toContain('뻑! 첫뻑');
  });

  it('보상 받는 뻑은 실수 반응이 아니라 이벤트 반응이다', () => {
    const next = playFirst(playing());
    expect(isRewardedPpuk(next.lastTurn?.events ?? [])).toBe(true);
    expect(rivalReaction(next, null, RIVAL_ID.TIGER).reaction).toBe(REACTION.MY_EVENT);
    const plain = { ...next, lastTurn: next.lastTurn && { ...next.lastTurn, events: [TURN_EVENT.PPUK] } };
    expect(rivalReaction(plain, null, RIVAL_ID.TIGER).reaction).toBe(REACTION.MY_BLUNDER);
  });
});

describe('나가리 이월 배수 표시', () => {
  it('대기·결과 때는 지갑의 다음 판 배수를, 판 중에는 그 판의 배수를 보인다', () => {
    const wallet = walletOf({ carry: 4 });
    expect(tableCarryOf(PHASE.READY, 1, wallet)).toBe(4);
    expect(tableCarryOf(PHASE.OVER, 2, wallet)).toBe(4);
    expect(tableCarryOf(PHASE.PLAY, 2, wallet)).toBe(2);
    expect(tableCarryOf(PHASE.DECIDE, 8, wallet)).toBe(8);
  });

  it('한쪽 머니가 0이면 다음 판은 다시 채우며 1배로 돌아가므로 1배로 보인다', () => {
    const broke = walletOf({ carry: 2, money: { [SIDE.ME]: RICH, [SIDE.COMPUTER]: 0 } });
    expect(nextCarryOfWallet(broke)).toBe(1);
    expect(nextCarryOfWallet(walletOf({ carry: 2 }))).toBe(2);
  });

  it('도장 글자와 스크린리더 문장', () => {
    expect(carryLabelOf(2)).toBe('나가리 ×2');
    expect(tableCarryLine(PHASE.PLAY, 2)).toBe('이번 판은 나가리로 점수가 2배예요.');
    expect(tableCarryLine(PHASE.OVER, 4)).toBe('다음 판은 점수가 4배예요.');
    expect(tableCarryLine(PHASE.PLAY, 1)).toBe('');
  });

  it('패를 돌릴 때 이월 배수가 걸려 있으면 안내 문장이 알린다', () => {
    const deck = Array.from({ length: 48 }, (_, id) => id);
    const next = gameReducer(INITIAL_STATE, { type: GAME_ACTION.DEAL, deck, carry: 2 });
    const line = announce(INITIAL_STATE, next, { type: GAME_ACTION.DEAL, deck, carry: 2 }, TIGER);
    expect(line).toContain('이번 판은 나가리로 점수가 2배예요.');
    const plain = gameReducer(INITIAL_STATE, { type: GAME_ACTION.DEAL, deck });
    expect(announce(INITIAL_STATE, plain, { type: GAME_ACTION.DEAL, deck }, TIGER)).not.toContain('나가리');
  });

  it('결과 배수 줄은 나가리 배수만 있어도 보인다', () => {
    expect(hasMultiplierOf(resultOf())).toBe(false);
    expect(hasMultiplierOf(resultOf({ carry: 2 }))).toBe(true);
  });
});

describe('뻑 보상 정산 표시', () => {
  it('순점수 식은 보상이 있을 때만 보인다', () => {
    expect(netFormulaOf(resultOf())).toBe('');
    expect(netFormulaOf(resultOf({ bonus: bonusOf(0, 21) }))).toBe('15점 − 21점 = −6점');
    expect(netFormulaOf(resultOf({ winner: SIDE.COMPUTER, points: 18, bonus: bonusOf(21, 0) }))).toBe(
      '−18점 + 21점 = 3점',
    );
    expect(netFormulaOf(resultOf({ winner: null, points: 0, bonus: bonusOf(7, 0) }))).toBe('');
    expect(netFormulaOf(resultOf({ winner: null, points: 0, bonus: bonusOf(7, 7) }))).toBe('7점 − 7점 = 0점');
  });

  it('보상 줄은 받은 쪽만 이름과 함께 나온다', () => {
    expect(bonusLinesOf(bonusOf(7, 21), TIGER)).toEqual([
      { side: SIDE.ME, name: '나', points: 7 },
      { side: SIDE.COMPUTER, name: '호 사장', points: 21 },
    ]);
    expect(bonusLinesOf(NO_BONUS, TIGER)).toEqual([]);
  });

  it('나가리라도 보상이 있으면 정산 장부를 보인다', () => {
    expect(isLedgerShown(resultOf({ winner: null, points: 0 }))).toBe(false);
    expect(isLedgerShown(resultOf({ winner: null, points: 0, bonus: bonusOf(0, 7) }))).toBe(true);
    expect(isLedgerShown(resultOf())).toBe(true);
    expect(isLedgerShown(null)).toBe(false);
  });

  it('돈의 방향과 판의 승패가 다르면 설명 문구가 그 이유를 말한다', () => {
    const wallet = walletOf();
    const paid = resultOf({ bonus: bonusOf(0, 21) });
    expect(resultCaptionOf(paid, settlementOf(wallet, paid), 1)).toBe('판은 이겼지만 뻑 보상으로 6점어치를 냈어요');
    const gained = resultOf({ winner: SIDE.COMPUTER, points: 18, bonus: bonusOf(21, 0) });
    expect(resultCaptionOf(gained, settlementOf(wallet, gained), 1)).toBe('판은 졌지만 뻑 보상으로 3점어치를 받았어요');
    const even = resultOf({ points: 7, bonus: bonusOf(0, 7) });
    expect(resultCaptionOf(even, settlementOf(wallet, even), 1)).toBe('점수와 뻑 보상이 맞비겨 머니는 그대로예요');
    const plain = resultOf();
    expect(resultCaptionOf(plain, settlementOf(wallet, plain), 1)).toBe('이번 판은 내 거예요');
  });

  it('나가리 결과는 다음 판 배수를 알리고, 보상이 오갔으면 그것도 알린다', () => {
    const wallet = walletOf();
    const draw = resultOf({ winner: null, points: 0 });
    expect(resultCaptionOf(draw, settlementOf(wallet, draw), 2)).toBe(
      '점수 없이 다음 판으로 넘어가요. 다음 판은 점수가 2배예요.',
    );
    const settled = resultOf({ winner: null, points: 0, bonus: bonusOf(0, 7) });
    expect(resultCaptionOf(settled, settlementOf(wallet, settled), 4)).toBe(
      '나가리지만 뻑 보상은 정산했어요. 다음 판은 점수가 4배예요.',
    );
    expect(resultCaptionOf(draw, settlementOf(wallet, draw), 1)).toBe('점수 없이 다음 판으로 넘어가요');
  });

  it('쓰리뻑 승패는 전용 문구를 쓴다', () => {
    const wallet = walletOf();
    const three = resultOf({ base: 7, points: 7, special: WIN_KIND.THREE_PPUK });
    expect(resultCaptionOf(three, settlementOf(wallet, three), 1)).toBe('쓰리뻑으로 그 자리에서 이겼어요');
    const lost = { ...three, winner: SIDE.COMPUTER };
    expect(resultCaptionOf(lost, settlementOf(wallet, lost), 1)).toBe('상대 쓰리뻑으로 그 자리에서 끝났어요');
  });
});

describe('고·스톱 창의 스톱 예상 금액', () => {
  const GWANGS = [0, 8, 28];
  const PI = [2, 3, 6, 7, 10, 11, 14, 15, 18, 19, 22, 23];

  const deciding = (carry: number, bonus: Record<Side, number>): GameState => ({
    ...INITIAL_STATE,
    phase: PHASE.DECIDE,
    turn: SIDE.ME,
    carry,
    ppuk: { ...INITIAL_STATE.ppuk, bonus },
    table: { ...INITIAL_STATE.table, captured: { [SIDE.ME]: GWANGS, [SIDE.COMPUTER]: [40, ...PI] } },
  });

  const stopNow = (state: GameState): GameResult => {
    const result = gameReducer(state, { type: GAME_ACTION.STOP, side: SIDE.ME }).result;
    if (!result) throw new Error('no result');
    return result;
  };

  it.each([
    { carry: 1, bonus: bonusOf(0, 0), label: '스톱하면 받는 돈', amount: 300 },
    { carry: 2, bonus: bonusOf(0, 0), label: '스톱하면 받는 돈', amount: 600 },
    { carry: 2, bonus: bonusOf(7, 0), label: '스톱하면 받는 돈', amount: 1300 },
    { carry: 1, bonus: bonusOf(0, 21), label: '스톱하면 내는 돈', amount: 1800 },
    { carry: 4, bonus: bonusOf(0, 7), label: '스톱하면 받는 돈', amount: 500 },
    { carry: 1, bonus: bonusOf(0, 3), label: '스톱하면 머니 변동 없음', amount: 0 },
  ])(
    '이월 $carry배·보상 $bonus이면 "$label $amount원"이고 스톱한 결과의 정산과 같다',
    ({ carry, bonus, label, amount }) => {
      const state = deciding(carry, bonus);
      const wallet = walletOf();
      const preview = stopPreviewOf(state, state.table).stop[SIDE.ME];
      expect(stopMoneyOf(wallet, preview)).toMatchObject({ label, amount });
      expect(settlementOf(wallet, preview)).toEqual(settlementOf(wallet, stopNow(state)));
    },
  );
});

describe('스톱 예상의 상한과 결과 안내', () => {
  const GWANGS = [0, 8, 28];
  const PI = [2, 3, 6, 7, 10, 11, 14, 15, 18, 19, 22, 23];

  it('내는 쪽이 나이고 내 머니가 모자라면 상한 메모의 주어가 나다', () => {
    const state: GameState = {
      ...INITIAL_STATE,
      phase: PHASE.DECIDE,
      turn: SIDE.ME,
      ppuk: { ...INITIAL_STATE.ppuk, bonus: bonusOf(0, 21) },
      table: { ...INITIAL_STATE.table, captured: { [SIDE.ME]: GWANGS, [SIDE.COMPUTER]: [40, ...PI] } },
    };
    const poor = walletOf({ money: { [SIDE.ME]: 500, [SIDE.COMPUTER]: RICH } });
    const money = stopMoneyOf(poor, stopPreviewOf(state, state.table).stop[SIDE.ME]);
    expect(money).toEqual({ flow: 'loss', label: '스톱하면 내는 돈', amount: 500 });
    expect(stopCappedNote(money.flow, TIGER)).toBe('내가 가진 만큼');
    expect(stopCappedNote('gain', TIGER)).toBe('호 사장이 가진 만큼');
  });

  it('결과 안내 문장은 뻑 보상을 함께 읽어 준다', () => {
    expect(ppukBonusLine(bonusOf(7, 21), TIGER)).toBe('뻑 보상 나 7점어치, 호 사장 21점어치.');
    expect(ppukBonusLine(NO_BONUS, TIGER)).toBe('');
    const prev: GameState = { ...INITIAL_STATE, phase: PHASE.DECIDE, turn: SIDE.ME };
    const next: GameState = { ...prev, phase: PHASE.OVER, result: resultOf({ bonus: bonusOf(0, 21) }) };
    expect(announce(prev, next, { type: GAME_ACTION.STOP, side: SIDE.ME }, TIGER)).toBe(
      '내가 스톱했어요. 이겼어요! 15점 뻑 보상 호 사장 21점어치.',
    );
  });
});

describe('뻑 더미 주인 표시', () => {
  it('바닥에 그 달이 3장일 때만 주인을 알려 준다', () => {
    const stacks = { 3: SIDE.COMPUTER, 9: SIDE.ME };
    expect(stackOwnerOf(stacks, 3, 3)).toBe(SIDE.COMPUTER);
    expect(stackOwnerOf(stacks, 9, 3)).toBe(SIDE.ME);
    expect(stackOwnerOf(stacks, 3, 2)).toBeNull();
    expect(stackOwnerOf(stacks, 5, 3)).toBeNull();
  });

  it('스크린리더 이름은 싼 쪽을 말한다', () => {
    expect(stackOwnerLabel(SIDE.ME, TIGER)).toBe('내가 싼 뻑');
    expect(stackOwnerLabel(SIDE.COMPUTER, TIGER)).toBe('호 사장이 싼 뻑');
  });
});
