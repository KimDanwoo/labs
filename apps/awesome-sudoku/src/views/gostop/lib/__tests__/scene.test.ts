import { SIDE } from '@views/gostop/config/game';
import { MOOD, REACTION } from '@views/gostop/config/rival';
import { RIVAL_LINES } from '@views/gostop/config/rivalLines';
import { ENDING_CHOICE, SCENE_AFTER, SCENE_ART, SCENE_ID, SCENE_KEY, SCENE_MODE } from '@views/gostop/config/scene';
import { SCENE_SCRIPTS } from '@views/gostop/config/sceneScript';
import { RIVAL_ID, STAGES } from '@views/gostop/config/story';
import { rivalLineOf } from '@views/gostop/lib/rival';
import {
  advancePlayer,
  choosePlayer,
  openPlayer,
  pendingScenesOf,
  sceneArtsOf,
  sceneKeyOf,
  sceneLinesOf,
  sceneViewOf,
  skipPlayer,
} from '@views/gostop/lib/scene';
import {
  MILESTONE_ORDER,
  parseSeen,
  replayScenesOf,
  SCENE_ORDER,
  seenBeforeEntrance,
  withSeenScene,
} from '@views/gostop/lib/sceneSeen';
import { INITIAL_STORY, parseStory, preparedTable } from '@views/gostop/lib/story';
import type { Wallet } from '@views/gostop/model/types/money';
import type { ScenePlayer } from '@views/gostop/model/types/scene';
import type { StoryState } from '@views/gostop/model/types/story';
import { describe, expect, it } from 'vitest';

const walletOf = (me: number, computer: number): Wallet => ({
  stake: 100,
  money: { [SIDE.ME]: me, [SIDE.COMPUTER]: computer },
  bestMoney: me,
  biggestWin: 0,
  refills: 0,
  lastGameId: null,
  lastBonusDate: null,
  lastSettlement: null,
  carry: 1,
});

const seenUpTo = (id: string) => SCENE_ORDER.slice(0, SCENE_ORDER.indexOf(id as never) + 1);
const milestonesUpTo = (id: string) => MILESTONE_ORDER.slice(0, MILESTONE_ORDER.indexOf(id as never) + 1);
const storyAt = (stage: number, seen: readonly string[], extra: Partial<StoryState> = {}): StoryState => ({
  ...INITIAL_STORY,
  stage,
  seeded: stage,
  seen: seen as StoryState['seen'],
  ...extra,
});

const play = (player: ScenePlayer | null, steps: number): ScenePlayer | null => {
  let current = player;
  for (let step = 0; step < steps; step += 1) current = current ? advancePlayer(current).player : null;
  return current;
};

describe('씬 순서', () => {
  it('프롤로그 → 상대마다 등장·앞서기·절반·구제·퇴장 → 마지막 상대 뒤에는 엔딩이다', () => {
    expect(SCENE_ORDER[0]).toBe(SCENE_ID.PROLOGUE);
    expect(SCENE_ORDER.at(-1)).toBe(SCENE_ID.ENDING);
    expect(SCENE_ORDER).toHaveLength(1 + STAGES.length * 5);
    expect(SCENE_ORDER.slice(1, 6)).toEqual(['enter-chick', 'first-chick', 'half-chick', 'relief-chick', 'exit-chick']);
    expect(SCENE_ORDER).not.toContain('exit-robot');
    expect(MILESTONE_ORDER).toHaveLength(1 + STAGES.length * 2);
    expect(MILESTONE_ORDER.slice(1, 3)).toEqual(['enter-chick', 'exit-chick']);
  });

  it('모든 씬에 대본이 있고 대사가 비어 있지 않다', () => {
    SCENE_ORDER.forEach((id) => expect(SCENE_SCRIPTS[id].lines.length).toBeGreaterThan(0));
  });

  it('그림은 프롤로그(사무실→화투판), AI 등장(로봇→뒤에 앉은 동료), 엔딩(동료→거리)에서 쓰고 선택지 뒤 그림도 미리 부른다', () => {
    const artsOf = (id: keyof typeof SCENE_SCRIPTS) => SCENE_SCRIPTS[id].lines.flatMap((line) => line.art ?? []);
    expect(artsOf(SCENE_ID.PROLOGUE)).toEqual([SCENE_ART.NOTICE, SCENE_ART.INTRO, SCENE_ART.ALLEY, SCENE_ART.DEN]);
    expect(artsOf('enter-robot')).toEqual([SCENE_ART.ROBOT, SCENE_ART.FINALE]);
    expect(artsOf(SCENE_ID.ENDING)).toEqual([SCENE_ART.FINALE]);
    expect(sceneArtsOf(SCENE_SCRIPTS.ending)).toEqual([SCENE_ART.FINALE, SCENE_ART.ENDING]);
  });
});

describe('어떤 씬을 보여 줄지 고르기', () => {
  it('처음 시작하면 프롤로그와 1단계 등장', () => {
    expect(pendingScenesOf(INITIAL_STORY, walletOf(1_000_000, 0))).toEqual([SCENE_ID.PROLOGUE, 'enter-chick']);
  });

  it('등장까지 봤으면 같은 상대와 다시 할 때는 씬이 없다', () => {
    expect(pendingScenesOf(storyAt(0, seenUpTo('enter-chick')), walletOf(1_000_000, STAGES[0]?.money ?? 0))).toEqual(
      [],
    );
  });

  it('상대 머니를 다 땄으면 진 상대의 퇴장과 다음 상대 등장', () => {
    expect(pendingScenesOf(storyAt(0, seenUpTo('enter-chick')), walletOf(1_000_000, 0))).toEqual([
      'exit-chick',
      'enter-raccoon',
    ]);
  });

  it('단계가 이미 넘어간 뒤(새로고침)여도 안 본 퇴장 씬부터 이어진다', () => {
    expect(pendingScenesOf(storyAt(1, seenUpTo('enter-chick')), walletOf(1_000_000, 50_000))).toEqual([
      'exit-chick',
      'enter-raccoon',
    ]);
  });

  it('호 사장을 털면 퇴장과 AI 등장, AI를 털면 엔딩만', () => {
    expect(pendingScenesOf(storyAt(4, seenUpTo('enter-tiger')), walletOf(1_000_000, 0))).toEqual([
      'exit-tiger',
      'enter-robot',
    ]);
    expect(pendingScenesOf(storyAt(5, seenUpTo('enter-robot')), walletOf(1_000_000, 0))).toEqual([SCENE_ID.ENDING]);
  });

  it('자유 대전에서는 엔딩까지 봤으면 씬이 없다', () => {
    const finished = storyAt(5, SCENE_ORDER, { isFinished: true });
    expect(pendingScenesOf(finished, walletOf(1_000_000, 1_000_000))).toEqual([]);
  });

  it('다시 보기는 본 씬만 순서대로', () => {
    expect(replayScenesOf(storyAt(1, ['enter-raccoon', 'prologue', 'enter-chick']))).toEqual([
      SCENE_ID.PROLOGUE,
      'enter-chick',
      'enter-raccoon',
    ]);
    expect(replayScenesOf(INITIAL_STORY)).toEqual([]);
  });

  it('다시 보기에는 퇴장까지 본 막의 앞서기·절반이 막 순서대로 들어가고, 일어나지 않은 구제는 빠진다', () => {
    const story = storyAt(1, [SCENE_ID.PROLOGUE, 'enter-chick', 'exit-chick', 'enter-raccoon', 'relief-raccoon']);
    expect(replayScenesOf(story)).toEqual([
      SCENE_ID.PROLOGUE,
      'enter-chick',
      'first-chick',
      'half-chick',
      'exit-chick',
      'enter-raccoon',
      'relief-raccoon',
    ]);
  });
});

describe('앞서기·절반·구제 씬 고르기', () => {
  const CHICK_MONEY = STAGES[0]?.money ?? 0;
  const FOX_MONEY = STAGES[2]?.money ?? 0;
  const ROBOT_MONEY = STAGES[5]?.money ?? 0;
  const afterChickEntrance = seenUpTo('enter-chick');

  it('상대 머니가 단계 시작 머니보다 처음 적어지면 앞서기 씬 하나', () => {
    expect(pendingScenesOf(storyAt(0, afterChickEntrance), walletOf(1_000_000, CHICK_MONEY - 1))).toEqual([
      'first-chick',
    ]);
  });

  it('앞서기·절반이 한꺼번에 채워지면 이번엔 앞서기만, 그다음 판에 절반', () => {
    const wallet = walletOf(1_000_000, CHICK_MONEY * 0.4);
    expect(pendingScenesOf(storyAt(0, afterChickEntrance), wallet)).toEqual(['first-chick']);
    expect(pendingScenesOf(storyAt(0, [...afterChickEntrance, 'first-chick']), wallet)).toEqual(['half-chick']);
    expect(pendingScenesOf(storyAt(0, [...afterChickEntrance, 'first-chick', 'half-chick']), wallet)).toEqual([]);
  });

  it('절반은 단계 시작 머니의 절반 이하부터', () => {
    const story = storyAt(0, [...afterChickEntrance, 'first-chick']);
    expect(pendingScenesOf(story, walletOf(1_000_000, CHICK_MONEY / 2 + 1))).toEqual([]);
    expect(pendingScenesOf(story, walletOf(1_000_000, CHICK_MONEY / 2))).toEqual(['half-chick']);
  });

  it('내 머니가 0이면 그 상대의 구제 씬 하나만, 같은 상대에게 또 잃으면 다시 나오지 않는다', () => {
    expect(pendingScenesOf(storyAt(0, afterChickEntrance), walletOf(0, CHICK_MONEY - 1))).toEqual(['relief-chick']);
    expect(pendingScenesOf(storyAt(0, [...afterChickEntrance, 'relief-chick']), walletOf(0, CHICK_MONEY * 2))).toEqual(
      [],
    );
  });

  it('새로고침으로 밑천을 이미 받았어도 마지막 판에서 다 잃었으면 구제 씬이 나온다', () => {
    const lost = { winner: SIDE.COMPUTER, points: 30, stake: 4000, amount: 120_000, isAllIn: true };
    const refilled = { ...walletOf(200_000, CHICK_MONEY + 120_000), lastSettlement: lost };
    expect(pendingScenesOf(storyAt(0, afterChickEntrance), refilled)).toEqual(['relief-chick']);
    const won = { ...lost, winner: SIDE.ME, isAllIn: false };
    expect(pendingScenesOf(storyAt(0, afterChickEntrance), { ...refilled, lastSettlement: won })).toEqual([]);
  });

  it('처음 시작할 때 내 머니가 0이어도 구제 씬은 나오지 않는다', () => {
    expect(pendingScenesOf(INITIAL_STORY, walletOf(0, 0))).toEqual([SCENE_ID.PROLOGUE, 'enter-chick']);
  });

  it('상대를 한 번에 털어 앞서기·절반을 못 봤으면 퇴장·등장만 보이고 새 상대의 조건 씬은 붙지 않는다', () => {
    expect(pendingScenesOf(storyAt(0, afterChickEntrance), walletOf(1_000_000, 0))).toEqual([
      'exit-chick',
      'enter-raccoon',
    ]);
  });

  it('예전 저장값(조건 씬 기록 없음)으로 이미 앞선 사용자는 등장 → 앞서기 → 절반을 한 판씩 본다', () => {
    const legacy = parseStory({ stage: 2, seeded: 2, isFinished: false, freeRival: RIVAL_ID.TIGER });
    const wallet = walletOf(1_000_000, FOX_MONEY * 0.4);
    expect(pendingScenesOf(legacy, wallet)).toEqual(['enter-fox']);
    const entered = withSeenScene(legacy, 'enter-fox');
    expect(pendingScenesOf(entered, wallet)).toEqual(['first-fox']);
    expect(pendingScenesOf(withSeenScene(entered, 'first-fox'), wallet)).toEqual(['half-fox']);
  });

  it('AI에게도 앞서기·절반·구제가 있고, 자유 대전에서는 조건 씬이 없다', () => {
    const robot = storyAt(5, seenUpTo('enter-robot'));
    expect(pendingScenesOf(robot, walletOf(1_000_000, ROBOT_MONEY - 1))).toEqual(['first-robot']);
    expect(pendingScenesOf(robot, walletOf(0, ROBOT_MONEY * 2))).toEqual(['relief-robot']);
    const fallen = preparedTable(robot, walletOf(0, ROBOT_MONEY - 1));
    const lost = { winner: SIDE.COMPUTER, points: 30, stake: 20_000, amount: 600_000, isAllIn: true };
    const justLost = { ...fallen.wallet, lastSettlement: lost };
    expect(fallen.story.stage).toBe(4);
    expect(pendingScenesOf(fallen.story, justLost)).toEqual(['relief-robot']);
    expect(pendingScenesOf(withSeenScene(fallen.story, 'relief-robot'), justLost)).toEqual([]);
    expect(pendingScenesOf(fallen.story, fallen.wallet)).toEqual([]);
    const free = storyAt(
      5,
      SCENE_ORDER.filter((id) => !id.startsWith('relief-')),
      { isFinished: true },
    );
    expect(pendingScenesOf(free, walletOf(0, 10))).toEqual([]);
  });
});

describe('본 씬 기록과 저장값', () => {
  it('본 씬을 순서대로 한 번만 더하고, 이미 있으면 그대로 둔다', () => {
    const story = withSeenScene(withSeenScene(INITIAL_STORY, 'enter-chick'), SCENE_ID.PROLOGUE);
    expect(story.seen).toEqual([SCENE_ID.PROLOGUE, 'enter-chick']);
    expect(withSeenScene(story, 'enter-chick')).toBe(story);
  });

  it('본 씬 기록이 없는 예전 저장값은 진행을 살리고, 지금 상대 등장 전까지를 본 것으로 친다', () => {
    const story = parseStory({ stage: 2, seeded: 2, isFinished: false, freeRival: RIVAL_ID.TIGER });
    expect(story.stage).toBe(2);
    expect(story.seen).toEqual(milestonesUpTo('exit-raccoon'));
    expect(pendingScenesOf(story, walletOf(1_000_000, 100_000))).toEqual(['enter-fox']);
  });

  it('1단계 진행 중인 예전 사용자는 프롤로그를 건너뛰고 1단계 등장만 본다', () => {
    const story = parseStory({ stage: 0, seeded: 0, isFinished: false, freeRival: RIVAL_ID.TIGER });
    expect(pendingScenesOf(story, walletOf(1_000_000, 20_000))).toEqual(['enter-chick']);
  });

  it('스토리를 끝낸 예전 사용자는 모든 씬을 본 것으로 친다', () => {
    expect(seenBeforeEntrance(5, true)).toEqual(MILESTONE_ORDER);
    expect(replayScenesOf(parseStory({ stage: 5, seeded: 5, isFinished: true, freeRival: RIVAL_ID.TIGER }))).toEqual(
      SCENE_ORDER.filter((id) => !id.startsWith('relief-')),
    );
  });

  it('깨진 씬 기록은 진행을 지우지 않고, 모르는 값은 버린다', () => {
    const broken = parseStory({ stage: 1, seeded: 1, isFinished: false, freeRival: RIVAL_ID.TIGER, seen: 'x' });
    expect(broken.stage).toBe(1);
    expect(broken.seen).toEqual(milestonesUpTo('exit-chick'));
    expect(parseSeen(['enter-chick', 'dragon', 3, 'prologue', 'prologue'], 0, false)).toEqual([
      SCENE_ID.PROLOGUE,
      'enter-chick',
    ]);
  });
});

describe('씬 넘기기', () => {
  it('씬이 없으면 열지 않는다', () => {
    expect(openPlayer([], SCENE_MODE.STORY)).toBeNull();
  });

  it('스토리 씬은 끝나면 판을 열고, 엔딩은 자유 대전을 열고, 다시 보기는 아무것도 열지 않는다', () => {
    expect(openPlayer(['exit-chick'], SCENE_MODE.STORY)?.after).toBe(SCENE_AFTER.DEAL);
    expect(openPlayer([SCENE_ID.ENDING], SCENE_MODE.STORY)?.after).toBe(SCENE_AFTER.FREE);
    expect(openPlayer([SCENE_ID.ENDING], SCENE_MODE.REPLAY)?.after).toBe(SCENE_AFTER.NONE);
  });

  it('한 줄씩 넘기고, 마지막 줄 다음에는 그 씬을 끝내고 다음 씬으로 간다', () => {
    const player = openPlayer(['exit-chick', 'enter-raccoon'], SCENE_MODE.STORY);
    const lastLine = SCENE_SCRIPTS['exit-chick'].lines.length - 1;
    const last = play(player, lastLine);
    expect(sceneViewOf(last)?.text).toBe(SCENE_SCRIPTS['exit-chick'].lines[lastLine]?.text);
    const step = last ? advancePlayer(last) : null;
    expect(step?.finished).toBe('exit-chick');
    expect(step?.player?.queue).toEqual(['enter-raccoon']);
    expect(step?.player?.line).toBe(0);
  });

  it('건너뛰기는 지금 씬을 끝낸 것으로 치고, 마지막 씬이면 닫는다', () => {
    const player = openPlayer(['enter-chick'], SCENE_MODE.STORY);
    expect(player && skipPlayer(player)).toEqual({ player: null, finished: 'enter-chick' });
  });

  it('엔딩은 사장 제안 뒤 선택지에서 멈추고, 고른 답에 따라 마지막 대사만 달라진다', () => {
    const choosing = play(openPlayer([SCENE_ID.ENDING], SCENE_MODE.STORY), SCENE_SCRIPTS.ending.lines.length - 1);
    expect(sceneViewOf(choosing)?.isChoosing).toBe(true);
    expect(sceneViewOf(choosing)?.nextLabel).toBe('다음');
    expect(choosing && advancePlayer(choosing).player).toBe(choosing);

    const texts = (choice: (typeof ENDING_CHOICE)[keyof typeof ENDING_CHOICE]) =>
      sceneLinesOf(SCENE_ID.ENDING, choice).map((line) => line.text);
    const back = texts(ENDING_CHOICE.RETURN);
    const stay = texts(ENDING_CHOICE.STAY);
    expect(back.slice(0, SCENE_SCRIPTS.ending.lines.length)).toEqual(stay.slice(0, SCENE_SCRIPTS.ending.lines.length));
    expect(back).not.toEqual(stay);
    expect(back.at(-1)).toBe(stay.at(-1));
    expect(back.at(-2)).toBe('잘 부탁드립니다, 선배님. 412개부터 고치시죠.');
    expect(stay.at(-2)).toBe('한 판 더 하시겠습니까. 이번엔 학습했습니다.');

    const chosen = choosing && choosePlayer(choosing, ENDING_CHOICE.STAY);
    expect(sceneViewOf(chosen)?.text).toBe('됐습니다. 여기가 벌이가 더 좋아서요.');
    expect(chosen && choosePlayer(chosen, ENDING_CHOICE.RETURN)).toBe(chosen);
  });
});

describe('씬 화면 값', () => {
  it('말하는 이 이름과 스크린리더 문장을 만든다', () => {
    const view = sceneViewOf(openPlayer(['enter-chick'], SCENE_MODE.STORY));
    expect(view?.speakerName).toBe('병아리 인턴');
    expect(view?.spoken).toBe('병아리 인턴: 선배님?! 선배님도 잘리셨어요?');
    const me = sceneViewOf(play(openPlayer(['enter-chick'], SCENE_MODE.STORY), 2));
    expect(me?.spoken).toBe('나: 석 달이면 수습도 안 끝났잖아.');
    expect(me?.speakerRival).toBeNull();
  });

  it('나레이션은 이름 없이 대사만 읽는다', () => {
    const view = sceneViewOf(openPlayer([SCENE_ID.PROLOGUE], SCENE_MODE.STORY));
    expect(view?.speakerName).toBe('');
    expect(view?.spoken).toBe('월요일 아침 9시. 십 년째 같은 자리, 같은 모니터.');
  });

  it('그림은 바뀐 줄부터 이어지고, 그림 없는 씬은 마지막으로 말한 상대 얼굴을 크게 보이며 그 표정을 따른다', () => {
    const prologue = openPlayer([SCENE_ID.PROLOGUE], SCENE_MODE.STORY);
    expect(sceneViewOf(play(prologue, 3))?.art).toBe(SCENE_ART.NOTICE);
    expect(sceneViewOf(play(prologue, 5))?.art).toBe(SCENE_ART.INTRO);
    expect(sceneViewOf(play(prologue, 11))?.art).toBe(SCENE_ART.DEN);
    const meLine = sceneViewOf(play(openPlayer(['enter-chick'], SCENE_MODE.STORY), 2));
    expect(meLine?.art).toBeNull();
    expect(meLine?.portrait).toEqual({ rival: RIVAL_ID.CHICK, mood: MOOD.IDLE });
    const chickInRaccoon = sceneViewOf(play(openPlayer(['enter-raccoon'], SCENE_MODE.STORY), 4));
    expect(chickInRaccoon?.speakerName).toBe('병아리 인턴');
    expect(chickInRaccoon?.portrait).toEqual({ rival: RIVAL_ID.CHICK, mood: MOOD.IDLE });
    const narratedRelief = sceneViewOf(play(openPlayer(['relief-chick'], SCENE_MODE.STORY), 1));
    expect(narratedRelief?.portrait).toEqual({ rival: RIVAL_ID.CHICK, mood: MOOD.SHOCKED });
    const opening = sceneViewOf(openPlayer(['relief-bear'], SCENE_MODE.STORY));
    expect(opening?.portrait).toEqual({ rival: RIVAL_ID.FOX, mood: MOOD.IDLE });
  });

  it('마지막 줄 버튼 문구는 다음에 열릴 것을 알린다', () => {
    const lastOf = (queue: Parameters<typeof openPlayer>[0], mode: Parameters<typeof openPlayer>[1]) => {
      const player = openPlayer(queue, mode);
      const id = queue[0];
      return id ? sceneViewOf(play(player, sceneLinesOf(id, null).length - 1))?.nextLabel : null;
    };
    expect(lastOf(['enter-chick'], SCENE_MODE.STORY)).toBe('판으로');
    expect(lastOf(['exit-chick', 'enter-raccoon'], SCENE_MODE.STORY)).toBe('다음');
    expect(lastOf(['enter-chick'], SCENE_MODE.REPLAY)).toBe('닫기');
  });

  it('Enter·Space는 다음 줄, Escape는 건너뛰기, 버튼 위의 Enter·Space는 버튼에 맡긴다', () => {
    expect(sceneKeyOf('Enter', false)).toBe(SCENE_KEY.ADVANCE);
    expect(sceneKeyOf(' ', false)).toBe(SCENE_KEY.ADVANCE);
    expect(sceneKeyOf('Escape', true)).toBe(SCENE_KEY.SKIP);
    expect(sceneKeyOf('Enter', true)).toBeNull();
    expect(sceneKeyOf('a', false)).toBeNull();
  });
});

describe('상대별 말풍선 대사', () => {
  const rivals = Object.values(RIVAL_ID);
  const spoken = Object.values(REACTION).filter((reaction) => reaction !== REACTION.QUIET);

  it('모든 상대 × 모든 반응에 대사가 1개 이상 있다', () => {
    rivals.forEach((rival) =>
      spoken.forEach((reaction) => expect(RIVAL_LINES[rival][reaction].length).toBeGreaterThan(0)),
    );
  });

  it('같은 반응이라도 상대마다 대사가 다르다', () => {
    spoken.forEach((reaction) => {
      const firsts = rivals.map((rival) => rivalLineOf(rival, reaction, 0));
      expect(new Set(firsts).size).toBe(rivals.length);
    });
  });

  it('조용한 반응에는 대사가 없다', () => {
    expect(rivalLineOf(RIVAL_ID.FOX, REACTION.QUIET, 3)).toBeNull();
  });
});
