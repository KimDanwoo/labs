import { LEVEL } from '@views/gostop/config/ai';
import { SIDE } from '@views/gostop/config/game';
import { MONEY_LIMIT, RELIEF_MONEY, RIVAL_MONEY } from '@views/gostop/config/money';
import { RIVAL_ID, STAGES, STORY_RELIEF_POINTS } from '@views/gostop/config/story';
import { INITIAL_WALLET, settleGame } from '@views/gostop/lib/money';
import { walletView } from '@views/gostop/lib/moneyView';
import {
  INITIAL_STORY,
  parseStory,
  preparedTable,
  stageClearOf,
  stageOf,
  tableSetupOf,
  withFreeRival,
} from '@views/gostop/lib/story';
import type { GameResult } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';
import type { StoryState } from '@views/gostop/model/types/story';
import { describe, expect, it } from 'vitest';

const walletOf = (me: number, computer: number): Wallet => ({
  ...INITIAL_WALLET,
  money: { [SIDE.ME]: me, [SIDE.COMPUTER]: computer },
});

const winOf = (points: number): GameResult => ({
  winner: SIDE.ME,
  base: points,
  goCount: 0,
  baks: [],
  shakes: 0,
  carry: 1,
  bonus: { me: 0, computer: 0 },
  special: null,
  points,
});

const FIRST = STAGES[0];
const LAST_INDEX = STAGES.length - 1;
const FINISHED: StoryState = { ...INITIAL_STORY, stage: LAST_INDEX, seeded: LAST_INDEX, isFinished: true };

describe('스토리 단계', () => {
  it('단계는 여섯이고 뒤로 갈수록 판돈과 상대 머니가 커지며 마지막은 AI다', () => {
    expect(STAGES.map((stage) => stage.rival)).toEqual([
      RIVAL_ID.CHICK,
      RIVAL_ID.RACCOON,
      RIVAL_ID.FOX,
      RIVAL_ID.BEAR,
      RIVAL_ID.TIGER,
      RIVAL_ID.ROBOT,
    ]);
    const isGrowing = STAGES.every((stage, index) => {
      const prev = STAGES[index - 1];
      return !prev || (stage.stake > prev.stake && stage.money > prev.money);
    });
    expect(isGrowing).toBe(true);
    expect(STAGES.at(-1)?.level).toBe(LEVEL.EXPERT);
  });

  it('실력은 쉬움, 보통 둘, 어려움 둘, 최고 순으로 올라간다', () => {
    expect(STAGES.map((stage) => stage.level)).toEqual([
      LEVEL.EASY,
      LEVEL.NORMAL,
      LEVEL.NORMAL,
      LEVEL.HARD,
      LEVEL.HARD,
      LEVEL.EXPERT,
    ]);
  });

  it('점당 판돈은 처음과 끝이 5배, 상대 머니는 10배 차이를 넘지 않는다', () => {
    const first = STAGES[0];
    const last = STAGES.at(-1);
    expect(first).toMatchObject({ stake: 4000, money: 200_000 });
    expect(last).toMatchObject({ stake: 20_000, money: 2_000_000 });
  });

  it('첫 판을 열면 상대 머니를 그 단계 금액으로 채우고 내 머니는 그대로 둔다', () => {
    const { story, wallet } = preparedTable(INITIAL_STORY, walletOf(1_000_000, 777));
    expect(story).toEqual({ ...INITIAL_STORY, seeded: 0 });
    expect(wallet.money).toEqual({ [SIDE.ME]: 1_000_000, [SIDE.COMPUTER]: FIRST?.money });
  });

  it('이미 채운 단계는 다시 채우지 않고 같은 객체를 돌려준다', () => {
    const story = { ...INITIAL_STORY, seeded: 0 };
    const wallet = walletOf(1_000_000, 4321);
    const prepared = preparedTable(story, wallet);
    expect(prepared.story).toBe(story);
    expect(prepared.wallet).toBe(wallet);
  });

  it('상대 머니를 다 따면 통과로 보고, 다음 판을 열 때 다음 상대로 넘어간다', () => {
    const story = { ...INITIAL_STORY, seeded: 0 };
    const beaten = walletOf(1_020_000, 0);
    expect(stageClearOf(story, beaten)).toEqual({ cleared: RIVAL_ID.CHICK, next: RIVAL_ID.RACCOON });
    expect(stageClearOf(story, walletOf(1_000_000, 1))).toBeNull();
    const next = preparedTable(story, beaten);
    expect(next.story).toEqual({ ...INITIAL_STORY, stage: 1, seeded: 1 });
    expect(next.wallet.money[SIDE.COMPUTER]).toBe(STAGES[1]?.money);
    expect(next.wallet.money[SIDE.ME]).toBe(1_020_000);
  });

  it('아직 채우지 않은 단계에서 상대 머니가 0이어도 통과가 아니다', () => {
    expect(stageClearOf(INITIAL_STORY, walletOf(100_000, 0))).toBeNull();
    expect(preparedTable(INITIAL_STORY, walletOf(100_000, 0)).story.stage).toBe(0);
  });

  it('첫 상대에게 올인되면 물러날 곳이 없어 그 자리에서 판돈의 50점어치를 받는다', () => {
    const story = { ...INITIAL_STORY, seeded: 0 };
    const broke = walletOf(0, 99_000);
    const { story: after, wallet } = preparedTable(story, broke);
    expect(after).toBe(story);
    expect(wallet.money).toEqual({
      [SIDE.ME]: (FIRST?.stake ?? 0) * STORY_RELIEF_POINTS,
      [SIDE.COMPUTER]: 99_000,
    });
    expect(wallet.refills).toBe(broke.refills + 1);
  });

  it('올인되면 한 단계 물러나 앞 상대 머니의 20%를 뽀찌로 받고, 앞 상대는 절반만 들고 앉는다', () => {
    const story = { ...INITIAL_STORY, stage: 3, seeded: 3 };
    const broke = { ...walletOf(0, 300_000), carry: 4 };
    const { story: after, wallet } = preparedTable(story, broke);
    expect(after).toEqual({ ...INITIAL_STORY, stage: 2, seeded: 2, kept: { [RIVAL_ID.BEAR]: 300_000 } });
    expect(wallet.money).toEqual({ [SIDE.ME]: 100_000, [SIDE.COMPUTER]: 250_000 });
    expect(wallet.refills).toBe(broke.refills + 1);
    expect(wallet.carry).toBe(1);
    expect(tableSetupOf(after, wallet, LEVEL.EASY)).toMatchObject({ rival: RIVAL_ID.FOX, stake: STAGES[2]?.stake });
    expect(preparedTable(after, wallet).story).toBe(after);
  });

  it('앞 상대를 다시 꺾고 돌아오면 막혔던 상대는 깎아 둔 머니 그대로 앉는다', () => {
    const fallen = { ...INITIAL_STORY, stage: 2, seeded: 2, kept: { [RIVAL_ID.BEAR]: 300_000 } };
    const beaten = walletOf(350_000, 0);
    expect(stageClearOf(fallen, beaten)).toEqual({ cleared: RIVAL_ID.FOX, next: RIVAL_ID.BEAR });
    const { story: after, wallet } = preparedTable(fallen, beaten);
    expect(after).toEqual({ ...INITIAL_STORY, stage: 3, seeded: 3, kept: {} });
    expect(wallet.money).toEqual({ [SIDE.ME]: 350_000, [SIDE.COMPUTER]: 300_000 });
  });

  it('물러난 자리에서 또 올인되면 한 단계씩 더 밀리고, 지나온 상대 머니를 모두 기억한다', () => {
    const fallen = { ...INITIAL_STORY, stage: 2, seeded: 2, kept: { [RIVAL_ID.BEAR]: 300_000 } };
    const { story: twice, wallet } = preparedTable(fallen, walletOf(0, 340_000));
    expect(twice).toEqual({
      ...INITIAL_STORY,
      stage: 1,
      seeded: 1,
      kept: { [RIVAL_ID.BEAR]: 300_000, [RIVAL_ID.FOX]: 340_000 },
    });
    expect(wallet.money).toEqual({ [SIDE.ME]: 60_000, [SIDE.COMPUTER]: 150_000 });
    const back = preparedTable(twice, walletOf(210_000, 0));
    expect(back.story).toEqual({ ...INITIAL_STORY, stage: 2, seeded: 2, kept: { [RIVAL_ID.BEAR]: 300_000 } });
    expect(back.wallet.money[SIDE.COMPUTER]).toBe(340_000);
  });

  it('내 돈을 따 처음 머니보다 불어난 상대 머니도 저장했다 읽은 뒤 그대로 돌아온다', () => {
    const story = { ...INITIAL_STORY, stage: 3, seeded: 3 };
    const fallen = preparedTable(story, walletOf(0, 1_100_000)).story;
    const restored = parseStory(JSON.parse(JSON.stringify(fallen)));
    expect(restored.kept).toEqual({ [RIVAL_ID.BEAR]: 1_100_000 });
    expect(preparedTable(restored, walletOf(350_000, 0)).wallet.money[SIDE.COMPUTER]).toBe(1_100_000);
  });

  it('남겨 둔 상대 머니는 저장했다 읽어도 같고, 깨진 값은 버린다', () => {
    const fallen = { ...INITIAL_STORY, stage: 2, seeded: 2, kept: { [RIVAL_ID.BEAR]: 300_000 } };
    expect(parseStory(JSON.parse(JSON.stringify(fallen)))).toEqual(fallen);
    const broken = { ...fallen, kept: { bear: -5, tiger: 'many', chick: 1000, robot: MONEY_LIMIT + 1, nobody: 3 } };
    expect(parseStory(JSON.parse(JSON.stringify(broken))).kept).toEqual({});
    expect(parseStory({ stage: 2, seeded: 2, isFinished: false, freeRival: RIVAL_ID.TIGER }).kept).toEqual({});
  });

  it('마지막 상대를 꺾으면 스토리가 끝나고 자유 대전처럼 채운다', () => {
    const story = { ...INITIAL_STORY, stage: LAST_INDEX, seeded: LAST_INDEX };
    const beaten = walletOf(5_000_000, 0);
    expect(stageClearOf(story, beaten)).toEqual({ cleared: RIVAL_ID.ROBOT, next: null });
    const { story: after, wallet } = preparedTable(story, beaten);
    expect(after.isFinished).toBe(true);
    expect(wallet.money[SIDE.COMPUTER]).toBe(RIVAL_MONEY);
    expect(stageOf(after)).toBeNull();
    expect(stageClearOf(after, walletOf(1, 0))).toBeNull();
    expect(preparedTable(after, walletOf(0, 5)).wallet.money[SIDE.ME]).toBe(RELIEF_MONEY);
  });
});

describe('판 설정', () => {
  it('스토리 중에는 상대·실력·판돈이 단계에서 정해진다', () => {
    const wallet = { ...walletOf(1, 1), stake: 10_000 };
    expect(tableSetupOf({ ...INITIAL_STORY, stage: 2, seeded: 2 }, wallet, LEVEL.EASY)).toEqual({
      rival: RIVAL_ID.FOX,
      level: LEVEL.NORMAL,
      stake: 8000,
      stage: 2,
    });
  });

  it('스토리가 끝나면 고른 상대·실력·판돈을 쓴다', () => {
    const wallet = { ...walletOf(1, 1), stake: 5000 };
    const story = withFreeRival(FINISHED, RIVAL_ID.BEAR);
    expect(tableSetupOf(story, wallet, LEVEL.EASY)).toEqual({
      rival: RIVAL_ID.BEAR,
      level: LEVEL.EASY,
      stake: 5000,
      stage: null,
    });
  });

  it('상대 고르기는 스토리가 끝난 뒤에만 된다', () => {
    expect(withFreeRival(INITIAL_STORY, RIVAL_ID.BEAR)).toBe(INITIAL_STORY);
    expect(withFreeRival(FINISHED, FINISHED.freeRival)).toBe(FINISHED);
    expect(withFreeRival(FINISHED, RIVAL_ID.ROBOT).freeRival).toBe(RIVAL_ID.ROBOT);
  });
});

describe('정산 판돈 고정', () => {
  it('판을 열 때 정해진 판돈으로 정산하고 저장된 내 판돈 선택은 건드리지 않는다', () => {
    const wallet = { ...walletOf(1_000_000, 1_000_000), stake: 100 };
    const settled = settleGame(wallet, 'g1', winOf(10), 2000);
    expect(settled.lastSettlement).toMatchObject({ stake: 2000, amount: 20_000 });
    expect(settled.stake).toBe(100);
  });

  it('화면에 보이는 지갑의 판돈은 정해진 판돈이다', () => {
    const wallet = { ...walletOf(1_000_000, 1_000_000), stake: 100 };
    const shown = walletView(wallet, { gameId: 'g1', result: winOf(10) }, 2000);
    expect(shown.stake).toBe(2000);
    expect(shown.money[SIDE.ME]).toBe(1_020_000);
    expect(walletView(wallet, null).stake).toBe(100);
  });
});

describe('스토리 저장값', () => {
  it('저장했다 읽어도 같다', () => {
    const story: StoryState = {
      stage: 3,
      seeded: 3,
      isFinished: false,
      freeRival: RIVAL_ID.FOX,
      seen: ['prologue', 'enter-chick'],
      kept: {},
    };
    expect(parseStory(JSON.parse(JSON.stringify(story)))).toEqual(story);
  });

  it('깨진 값은 처음 상태로 읽는다', () => {
    const broken: unknown[] = [
      null,
      'x',
      [],
      { stage: 99, seeded: null, isFinished: false, freeRival: RIVAL_ID.TIGER },
      { stage: -1, seeded: null, isFinished: false, freeRival: RIVAL_ID.TIGER },
      { stage: 1.5, seeded: null, isFinished: false, freeRival: RIVAL_ID.TIGER },
      { stage: 0, seeded: 9, isFinished: false, freeRival: RIVAL_ID.TIGER },
      { stage: 0, seeded: null, isFinished: 'no', freeRival: RIVAL_ID.TIGER },
      { stage: 0, seeded: null, isFinished: false, freeRival: 'dragon' },
    ];
    broken.forEach((raw) => expect(parseStory(raw)).toBe(INITIAL_STORY));
  });
});
