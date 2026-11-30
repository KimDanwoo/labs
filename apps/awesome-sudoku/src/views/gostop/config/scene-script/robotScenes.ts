import { MOOD } from '@views/gostop/config/rival';
import { ENDING_CHOICE, SCENE_ART, SCENE_ID, SPEAKER } from '@views/gostop/config/scene';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { ActSceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;
const { CHICK, RACCOON, FOX, BEAR, TIGER, ROBOT } = RIVAL_ID;

export const ROBOT_SCENES: Record<ActSceneId<typeof ROBOT> | typeof SCENE_ID.ENDING, SceneScript> = {
  'enter-robot': {
    title: '마지막 상대 · AI',
    rival: ROBOT,
    lines: [
      { speaker: NARRATOR, text: '방이 조용해진다. 맞은편에 작은 기계가 앉는다.', art: SCENE_ART.ROBOT },
      { speaker: ROBOT, text: '안녕하세요. 당신의 저장소로 학습했습니다.', mood: MOOD.IDLE },
      { speaker: ROBOT, text: "'나중에 고침'이 412개였습니다. 전부 읽었습니다.", mood: MOOD.HAPPY },
      { speaker: ME, text: '…그건 나중에 고치려고 했어.' },
      { speaker: ROBOT, text: '승률을 계산했습니다. 당신이 이길 확률은 낮습니다.', mood: MOOD.GLOAT },
      { speaker: NARRATOR, text: '등 뒤로 네 사람이 다가와 앉는다.', art: SCENE_ART.FINALE },
      { speaker: ME, text: '확률은 됐고, 패나 돌려.' },
    ],
  },
  'first-robot': {
    title: 'AI · 예측',
    rival: ROBOT,
    lines: [
      { speaker: ROBOT, text: '예측 범위 안의 패배입니다.', mood: MOOD.IDLE },
      { speaker: ROBOT, text: '당신이라면 다음 판에 고를 부릅니다.', mood: MOOD.GLOAT },
      { speaker: ROBOT, text: '그래서 제가 먼저 부르겠습니다.', mood: MOOD.GLOAT },
      { speaker: CHICK, text: '선배님, 쟤 선배님이랑 똑같이 쳐요!', mood: MOOD.SHOCKED },
    ],
  },
  'half-robot': {
    title: 'AI · 미루던 자리',
    rival: ROBOT,
    lines: [
      { speaker: ROBOT, text: '오차가 누적되고 있습니다. 재학습이 필요합니다.', mood: MOOD.SHOCKED },
      { speaker: BEAR, text: '자네가 평소에 안 하던 걸 하게.', mood: MOOD.IDLE },
      { speaker: FOX, text: '저 녀석은 당신이 미루던 데서 똑같이 미뤄요.', mood: MOOD.GLOAT },
      { speaker: ME, text: '그럼 오늘은 안 미룬다.' },
    ],
  },
  'relief-robot': {
    title: '빈털터리',
    rival: ROBOT,
    lines: [
      { speaker: ROBOT, text: '자금이 0입니다. 종료를 권장합니다.', mood: MOOD.IDLE },
      { speaker: RACCOON, text: '일정 연장합니다. 예산은 저희가 대죠.', mood: MOOD.GLOAT },
      { speaker: ME, text: '한 판 더. 이번엔 다르게 친다.' },
    ],
  },
  [SCENE_ID.ENDING]: {
    title: '엔딩',
    rival: ROBOT,
    lines: [
      { speaker: ROBOT, text: '패배를 확인했습니다. 원인 분석… 불가.', art: SCENE_ART.FINALE, mood: MOOD.SHOCKED },
      { speaker: ROBOT, text: '당신은 왜 불리한 판에서 ‘고’를 불렀습니까.', mood: MOOD.IDLE },
      { speaker: ME, text: '그냥. 될 것 같았어.' },
      { speaker: ROBOT, text: '‘그냥’. 학습 데이터에 없는 값입니다.', mood: MOOD.SHOCKED },
      { speaker: ROBOT, text: '413번째 ‘나중에 고침’으로 기록하겠습니다.', mood: MOOD.HAPPY },
      { speaker: NARRATOR, text: '사장이 돌아온다. 탁자 위가 텅 비어 있다.' },
      { speaker: TIGER, text: '자, 자네! 다시 오게. 연봉은 두 배…', mood: MOOD.SHOCKED },
      { speaker: TIGER, text: '아니, 내 남은 돈 전부 줌세.', mood: MOOD.HAPPY },
    ],
    choice: {
      options: [
        {
          id: ENDING_CHOICE.RETURN,
          label: '돌아간다',
          lines: [
            { speaker: ME, text: '좋습니다. 조건이 있어요.' },
            { speaker: ME, text: '이 사람들 전부. 그리고 이 녀석도요.' },
            { speaker: BEAR, text: "보고서의 '함께', 다시 써넣겠네.", mood: MOOD.HAPPY },
            { speaker: ROBOT, text: '잘 부탁드립니다, 선배님. 412개부터 고치시죠.', mood: MOOD.HAPPY },
          ],
        },
        {
          id: ENDING_CHOICE.STAY,
          label: '판에 남는다',
          lines: [
            { speaker: ME, text: '됐습니다. 여기가 벌이가 더 좋아서요.' },
            { speaker: NARRATOR, text: '간판 없던 문에 간판이 걸린다.' },
            { speaker: CHICK, text: '제가 패 돌릴게요! 이제 좀 쳐요!', mood: MOOD.HAPPY },
            { speaker: ROBOT, text: '한 판 더 하시겠습니까. 이번엔 학습했습니다.', mood: MOOD.GLOAT },
          ],
        },
      ],
      outro: [
        {
          speaker: NARRATOR,
          text: '모두 꺾었어요. 이제 상대·실력·판돈을 골라 자유롭게 칠 수 있어요.',
          art: SCENE_ART.ENDING,
        },
      ],
    },
  },
};
