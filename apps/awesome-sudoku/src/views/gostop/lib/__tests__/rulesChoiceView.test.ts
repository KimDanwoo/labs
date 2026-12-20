import { GUKJIN_ID, GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { ANNOUNCE_COPY, GUKJIN_COPY, SPECIAL_CAPTION, STATUS_TEXT } from '@views/gostop/config/copy';
import { GAME_ACTION, PHASE, SIDE, WIN_KIND } from '@views/gostop/config/game';
import { CHONGTONG_STEP_MS, STEP_KIND } from '@views/gostop/config/playback';
import { REACTION } from '@views/gostop/config/rival';
import { RIVAL_ID } from '@views/gostop/config/story';
import { announce } from '@views/gostop/lib/announce';
import { boardView } from '@views/gostop/lib/board';
import { chongtongPayLine, chongtongShownOf, fullMonthCardsOf } from '@views/gostop/lib/chongtongView';
import { flightKeyOf, gukjinLabelOf, gukjinShiftOf, gukjinViewOf } from '@views/gostop/lib/gukjinView';
import { jokboProgress } from '@views/gostop/lib/jokbo';
import { INITIAL_WALLET } from '@views/gostop/lib/money';
import { transitionSteps } from '@views/gostop/lib/playback';
import { bakRisks } from '@views/gostop/lib/risk';
import { rivalReaction } from '@views/gostop/lib/rival';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { resultCaptionOf } from '@views/gostop/lib/settleView';
import { isShakeAsked, shakeCardsOf } from '@views/gostop/lib/shakeView';
import { gameStatus } from '@views/gostop/lib/view';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameAction, GameState, Table } from '@views/gostop/model/types/gostop';
import { describe, expect, it } from 'vitest';

const TIGER = rivalCopy(RIVAL_ID.TIGER);
const THREE_GWANG = [0, 8, 28];
const HONG_DAN = [1, 5, 9];
const PLAIN_PI = [2, 3, 6, 7, 10, 11, 14, 15, 18];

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

const ONLY_MINE = [
  [0, 1, 2, 3, 4, 8, 12, 16, 20, 24],
  [5, 9, 13, 17, 21, 25, 28, 32, 36, 40],
  [6, 10, 14, 18, 22, 26, 29, 33],
].flat();
const ONLY_RIVAL = [ONLY_MINE.slice(10, 20), ONLY_MINE.slice(0, 10), ONLY_MINE.slice(20)].flat();
const deckOf = (head: readonly number[]): number[] => [
  ...head,
  ...Array.from({ length: 48 }, (_, id) => id).filter((id) => !head.includes(id)),
];
const dealAction = (head: readonly number[], carry?: number): GameAction => ({
  type: GAME_ACTION.DEAL,
  deck: deckOf(head),
  carry,
});
const dealt = (head: readonly number[], carry?: number): GameState =>
  gameReducer(INITIAL_STATE, dealAction(head, carry));
const chongtong = (claim: boolean): GameAction => ({ type: GAME_ACTION.CHONGTONG, side: SIDE.ME, claim });

describe('국진 스위치 표시', () => {
  it('국진이 없으면 스위치가 없고, 내 차례면 바꾼 뒤 점수를 미리 보여 준다', () => {
    expect(gukjinViewOf(playing({}), [2, 3], SIDE.ME)).toBeNull();
    const myCaptured = [...PLAIN_PI, GUKJIN_ID];
    const view = gukjinViewOf(playing({ myCaptured }), myCaptured, SIDE.ME);
    expect(view).toEqual({ isPi: false, canSwitch: true, points: 0, switchedPoints: 2, block: null });
    expect(gukjinLabelOf(view ?? { isPi: false, canSwitch: true, points: 0, switchedPoints: 2, block: null })).toBe(
      `${GUKJIN_COPY.switchLabel}, 지금 0점, 바꾸면 2점`,
    );
  });

  it('상대 차례에는 바꿀 수 없고, 고·스톱 창에서 7점이 깨지면 이유를 알려 준다', () => {
    const myCaptured = [...THREE_GWANG, ...HONG_DAN, ...PLAIN_PI, GUKJIN_PI_ID];
    const waiting = gukjinViewOf(playing({ myCaptured }, { turn: SIDE.COMPUTER }), myCaptured, SIDE.ME);
    expect(waiting?.canSwitch).toBe(false);
    expect(waiting?.block).toBeNull();
    const deciding = playing({ myCaptured }, { phase: PHASE.DECIDE });
    expect(gukjinViewOf(deciding, myCaptured, SIDE.ME)).toMatchObject({
      isPi: true,
      canSwitch: false,
      block: 'winScore',
    });
    const richer = [...myCaptured, 19];
    const afterGo = playing(
      { myCaptured: richer },
      { phase: PHASE.DECIDE, goScore: { [SIDE.ME]: 7, [SIDE.COMPUTER]: 0 } },
    );
    expect(gukjinViewOf(afterGo, richer, SIDE.ME)).toMatchObject({ points: 9, switchedPoints: 7, block: 'goScore' });
  });

  it('재생 중에는 스위치를 잠근다', () => {
    const myCaptured = [...PLAIN_PI, GUKJIN_ID];
    const state = playing({ myCaptured });
    const [deal] = transitionSteps(INITIAL_STATE, state, dealAction(ONLY_RIVAL));
    expect(boardView(state, null).gukjin[SIDE.ME]?.canSwitch).toBe(true);
    expect(boardView(state, deal ?? null).gukjin[SIDE.ME]?.canSwitch).toBe(false);
  });

  it('차례 전후로 국진 쓰임이 바뀌었는지 알아내고, 쌍피 국진은 원래 카드 자리로 날아간다', () => {
    expect(gukjinShiftOf([], [GUKJIN_ID])).toBeNull();
    expect(gukjinShiftOf([], [GUKJIN_PI_ID])).toBe('pi');
    expect(gukjinShiftOf([GUKJIN_PI_ID], [GUKJIN_ID])).toBe('yeol');
    expect(gukjinShiftOf([GUKJIN_PI_ID], [GUKJIN_PI_ID])).toBeNull();
    expect(flightKeyOf(GUKJIN_PI_ID)).toBe(GUKJIN_ID);
    expect(flightKeyOf(3)).toBe(3);
  });

  it('바꾸면 안내 문장으로 알리고, 차례 끝 자동 전환도 알린다', () => {
    const myCaptured = [...PLAIN_PI, GUKJIN_ID];
    const state = playing({ myCaptured });
    const action: GameAction = { type: GAME_ACTION.GUKJIN, side: SIDE.ME, asPi: true };
    expect(announce(state, gameReducer(state, action), action, TIGER)).toBe(
      `내가 ${ANNOUNCE_COPY.gukjin} ${ANNOUNCE_COPY.gukjinTo.pi}`,
    );
    const nearlySeven = [0, 8, 28, 1, 5, 9, ...PLAIN_PI.slice(0, 9), GUKJIN_ID];
    const auto = playing({ me: [20, 21], computer: [36, 37], deck: [24, 40, 41, 44], myCaptured: nearlySeven });
    const play: GameAction = { type: GAME_ACTION.PLAY, side: SIDE.ME, card: 20 };
    expect(announce(auto, gameReducer(auto, play), play, TIGER)).toContain(ANNOUNCE_COPY.gukjinTo.pi);
  });
});

describe('국진 선택이 족보·박 위험에 반영된다', () => {
  const haveOf = (captured: readonly number[], key: string): number | undefined =>
    jokboProgress(captured).find((item) => item.key === key)?.have;

  it('쌍피로 쓰면 족보 진행에서 열끗 1장이 빠지고 피 2장이 늘어난다', () => {
    const asYeol = [2, 3, 4, GUKJIN_ID];
    const asPi = [2, 3, 4, GUKJIN_PI_ID];
    expect([haveOf(asYeol, 'yeol'), haveOf(asYeol, 'pi')]).toEqual([2, 2]);
    expect([haveOf(asPi, 'yeol'), haveOf(asPi, 'pi')]).toEqual([1, 4]);
  });

  it('쌍피로 쓰면 피박 위험에서 벗어날 수 있다', () => {
    const rival = [...PLAIN_PI, 19];
    const mine = [22, 23, 26, 27, 30, 31];
    expect(bakRisks([...mine, GUKJIN_ID], rival)).toContain('piBak');
    expect(bakRisks([...mine, GUKJIN_PI_ID], rival)).not.toContain('piBak');
  });
});

describe('흔들기 묻기 표시', () => {
  it('흔들 수 있는 손패와 보여 줄 세 장을 고른다', () => {
    const state = playing({ me: [0, 1, 2, 40], computer: [36, 37], floor: [20], deck: [24, 25, 26, 27] });
    expect([...boardView(state, null).shakable]).toEqual([0, 1, 2]);
    expect(shakeCardsOf([40, 2, 0, 1], 1)).toEqual([0, 1, 2]);
    expect(isShakeAsked(0, 2)).toBe(true);
    expect(isShakeAsked(0, 40)).toBe(false);
    expect(isShakeAsked(null, 0)).toBe(false);
  });

  it('같은 달 네 장은 묻지 않는다', () => {
    const state = playing({ me: [0, 1, 2, 3, 40], computer: [36, 37], floor: [20], deck: [24, 25, 26, 27] });
    expect(boardView(state, null).shakable.size).toBe(0);
  });
});

describe('총통 표시', () => {
  it('손에서 같은 달 네 장을 찾는다', () => {
    expect(fullMonthCardsOf([40, 3, 1, 2, 0, 5])).toEqual([0, 1, 2, 3]);
    expect(fullMonthCardsOf([0, 1, 2, 4])).toEqual([]);
  });

  it('내가 물어볼 차례면 총통 창과 상태 문구, 안내 문장을 연다', () => {
    const asked = dealt(ONLY_MINE, 2);
    const view = boardView(asked, null);
    expect(view.isChongtongAsked).toBe(true);
    expect(view.isMyTurn).toBe(false);
    expect(view.chongtong).toEqual({ side: SIDE.ME, month: 1, cards: [0, 1, 2, 3] });
    expect(view.chongtongOffer?.points).toBe(20);
    expect(STATUS_TEXT[gameStatus(view.phase, view.turn)]).toBe(STATUS_TEXT.chongtong);
    expect(announce(INITIAL_STATE, asked, dealAction(ONLY_MINE, 2), TIGER)).toContain(ANNOUNCE_COPY.chongtongAsk);
  });

  it('딜 연출 중에는 총통 창을 열지 않는다', () => {
    const asked = dealt(ONLY_MINE);
    const [deal] = transitionSteps(INITIAL_STATE, asked, dealAction(ONLY_MINE));
    expect(boardView(asked, deal ?? null).isChongtongAsked).toBe(false);
  });

  it('컴퓨터가 물어볼 차례에는 손패를 드러내지 않는다', () => {
    const asked = dealt(ONLY_RIVAL);
    expect(asked.phase).toBe(PHASE.CHONGTONG);
    expect(asked.turn).toBe(SIDE.COMPUTER);
    expect(chongtongShownOf(asked)).toBeNull();
    expect(boardView(asked, null).isChongtongAsked).toBe(false);
  });

  it('총통으로 끝나면 이긴 쪽의 네 장을 보이고, 총통 문구로 결과를 알린다', () => {
    const asked = dealt(ONLY_RIVAL);
    const claim: GameAction = { type: GAME_ACTION.CHONGTONG, side: SIDE.COMPUTER, claim: true };
    const over = gameReducer(asked, claim);
    expect(chongtongShownOf(over)).toEqual({ side: SIDE.COMPUTER, month: 1, cards: [0, 1, 2, 3] });
    expect(announce(asked, over, claim, TIGER)).toBe('졌어요 총통 10점');
    expect(resultCaptionOf(over.result, null, 1)).toBe(SPECIAL_CAPTION[WIN_KIND.CHONGTONG].lose);
    expect(rivalReaction(over, null, RIVAL_ID.TIGER).reaction).toBe(REACTION.RIVAL_CHONGTONG);
  });

  it('총통 결과 단계에 컷인을 붙이고, 그냥 치기는 안내만 한다', () => {
    const asked = dealt(ONLY_MINE);
    const [claimStep] = transitionSteps(asked, gameReducer(asked, chongtong(true)), chongtong(true));
    expect(claimStep?.kind).toBe(STEP_KIND.RESULT);
    expect(claimStep?.cutIn).toMatchObject({ label: '총통!', tone: 'mine' });
    expect(claimStep?.durationMs).toBe(CHONGTONG_STEP_MS);
    expect(rivalReaction(gameReducer(asked, chongtong(true)), claimStep ?? null, RIVAL_ID.TIGER).reaction).toBe(
      REACTION.MY_CHONGTONG,
    );
    const played = gameReducer(asked, chongtong(false));
    expect(announce(asked, played, chongtong(false), TIGER)).toBe(
      `${ANNOUNCE_COPY.chongtongPlay} ${ANNOUNCE_COPY.myTurn}`,
    );
  });

  it('받을 돈 식에 이월 배수와 점당을 넣고, 상대가 가진 만큼만 받는다', () => {
    const offer = boardView(dealt(ONLY_MINE, 2), null).chongtongOffer;
    if (!offer) throw new Error('총통 제안이 없어요');
    const wallet = { ...INITIAL_WALLET, stake: 500 };
    expect(chongtongPayLine(offer, wallet)).toBe('10점 × 나가리 2배 × 점당 500원 = 10,000원');
    const poor = { ...wallet, money: { ...wallet.money, [SIDE.COMPUTER]: 3000 } };
    expect(chongtongPayLine(offer, poor)).toBe('10점 × 나가리 2배 × 점당 500원 = 3,000원 (가진 만큼)');
  });
});
