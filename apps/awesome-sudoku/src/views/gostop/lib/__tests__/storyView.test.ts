import { LEVEL } from '@views/gostop/config/ai';
import { GAME_ACTION, SIDE } from '@views/gostop/config/game';
import { MOTION, PLAYBACK_ACTION } from '@views/gostop/config/playback';
import { RIVAL_ID, STAGES } from '@views/gostop/config/story';
import { INITIAL_WALLET } from '@views/gostop/lib/money';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { INITIAL_STORY, preparedTable } from '@views/gostop/lib/story';
import {
  introLine,
  isFreshStage,
  ladderOf,
  ladderProgress,
  ladderStatsOf,
  replayLabelOf,
  resultTitleOf,
  stageMarkOf,
  stageMarkSpoken,
  stageMarkText,
  stageOfRival,
} from '@views/gostop/lib/storyView';
import { INITIAL_PLAYBACK, playbackReducer } from '@views/gostop/model/reducer/playbackReducer';
import type { GameResult } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';
import type { StoryState, TableSetup } from '@views/gostop/model/types/story';
import { describe, expect, it } from 'vitest';

const walletOf = (me: number, computer: number): Wallet => ({
  ...INITIAL_WALLET,
  money: { [SIDE.ME]: me, [SIDE.COMPUTER]: computer },
});

const THIRD: StoryState = { ...INITIAL_STORY, stage: 2, seeded: 2 };
const FINISHED: StoryState = {
  ...INITIAL_STORY,
  stage: STAGES.length - 1,
  seeded: STAGES.length - 1,
  isFinished: true,
};
const RACCOON_SETUP: TableSetup = { rival: RIVAL_ID.RACCOON, level: LEVEL.NORMAL, stake: 1000, stage: 1 };
const WIN: GameResult = {
  winner: SIDE.ME,
  base: 7,
  goCount: 0,
  baks: [],
  shakes: 0,
  carry: 1,
  bonus: { me: 0, computer: 0 },
  special: null,
  points: 7,
};

describe('도장깨기 진행 표시', () => {
  it('지난 상대는 통과, 지금 상대는 강조, 남은 상대는 잠금이다', () => {
    expect(ladderOf(THIRD).map((rung) => rung.state)).toEqual([
      'passed',
      'passed',
      'current',
      'locked',
      'locked',
      'locked',
    ]);
  });

  it('이름은 순서대로, 띄어쓰기에서 두 줄로 나눈다', () => {
    const ladder = ladderOf(INITIAL_STORY);
    expect(ladder.map((rung) => rung.name)).toEqual([
      '병아리 인턴',
      '너구리 기획자',
      '여우 QA',
      '곰 CTO',
      '호 사장',
      'AI',
    ]);
    expect(ladder[0]?.lines).toEqual(['병아리', '인턴']);
    expect(ladder[5]?.lines).toEqual(['AI']);
  });

  it('스토리를 끝내면 모두 통과이고 진행 선은 끝까지 찬다', () => {
    expect(ladderOf(FINISHED).every((rung) => rung.state === 'passed')).toBe(true);
    expect(ladderProgress(FINISHED)).toBe('100%');
    expect(ladderProgress(INITIAL_STORY)).toBe('0%');
    expect(ladderProgress({ ...THIRD, stage: 1 })).toBe('20%');
  });

  it('지금 몇 번째 상대인지 "n/6"으로 보이고 자유 대전에서는 없다', () => {
    const mark = stageMarkOf(RACCOON_SETUP);
    expect(mark).toEqual({ current: 2, total: 6 });
    expect(mark && stageMarkText(mark)).toBe('2/6');
    expect(mark && stageMarkSpoken(mark)).toBe('도장깨기 6명 중 2번째 상대');
    expect(stageMarkOf({ ...RACCOON_SETUP, stage: null })).toBeNull();
  });

  it('지금 상대의 실력·점당 판돈·남은 머니를 보여 준다', () => {
    expect(ladderStatsOf(RACCOON_SETUP, 42_000)).toEqual([
      { label: '실력', value: '보통' },
      { label: '점당', value: '1,000원' },
      { label: '남은 머니', value: '42,000원' },
    ]);
  });
});

describe('새 상대 등장', () => {
  it('새로 채운 단계의 첫 판이면 등장이다', () => {
    expect(isFreshStage(preparedTable(INITIAL_STORY, walletOf(100_000, 1_000_000)))).toBe(true);
    const cleared = { ...INITIAL_STORY, seeded: 0 };
    expect(isFreshStage(preparedTable(cleared, walletOf(120_000, 0)))).toBe(true);
  });

  it('상대 머니가 이미 움직였거나 자유 대전이면 등장이 아니다', () => {
    const seeded = { ...INITIAL_STORY, seeded: 0 };
    expect(isFreshStage(preparedTable(seeded, walletOf(90_000, 25_000)))).toBe(false);
    expect(isFreshStage(preparedTable(FINISHED, walletOf(90_000, 25_000)))).toBe(false);
  });

  it('첫 상대와 다음 상대 안내 문장', () => {
    expect(introLine({ rival: RIVAL_ID.CHICK, level: LEVEL.EASY, stake: 500, stage: 0 })).toBe(
      '첫 상대는 병아리 인턴이에요. 점당 500원.',
    );
    expect(introLine(RACCOON_SETUP)).toBe('다음 상대는 너구리 기획자예요. 점당 1,000원.');
  });

  it('패를 돌릴 때 등장 안내가 맨 앞에 붙는다', () => {
    const dealt = playbackReducer(INITIAL_PLAYBACK, {
      type: PLAYBACK_ACTION.APPLY,
      action: { type: GAME_ACTION.DEAL, deck: Array.from({ length: 48 }, (_, id) => id) },
      motion: MOTION.REDUCED,
      rival: RIVAL_ID.RACCOON,
      intro: introLine(RACCOON_SETUP),
    });
    expect(dealt.announcement).toMatch(/^다음 상대는 너구리 기획자예요\. 점당 1,000원\. 패를 돌렸어요\./);
  });
});

describe('통과 결과 창', () => {
  const chick = rivalCopy(RIVAL_ID.CHICK);

  it('통과하면 제목이 축하로, 버튼이 다음 상대로 바뀐다', () => {
    const clear = { cleared: RIVAL_ID.CHICK, next: RIVAL_ID.RACCOON };
    expect(resultTitleOf(WIN, clear, chick)).toBe('병아리 인턴을 털었어요!');
    expect(replayLabelOf(clear)).toBe('다음 상대');
  });

  it('마지막 상대를 꺾으면 완료 제목과 자유 대전 버튼이다', () => {
    const last = { cleared: RIVAL_ID.ROBOT, next: null };
    expect(resultTitleOf(WIN, last, rivalCopy(RIVAL_ID.ROBOT))).toBe('모두 꺾었어요!');
    expect(replayLabelOf(last)).toBe('자유 대전');
  });

  it('통과가 아니면 예전 제목과 다시 하기다', () => {
    expect(resultTitleOf(WIN, null, chick)).toBe('이겼어요!');
    expect(replayLabelOf(null)).toBe('다시 하기');
  });

  it('다음 상대의 단계 정보를 찾는다', () => {
    expect(stageOfRival(RIVAL_ID.FOX)).toEqual(STAGES[2]);
  });
});
