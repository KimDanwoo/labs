import { MOOD } from '@views/gostop/config/rival';
import { ENDING_CHOICE, SCENE_ART, SCENE_ID, SPEAKER } from '@views/gostop/config/scene';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { SceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;
const { CHICK, RACCOON, FOX, BEAR, TIGER, ROBOT } = RIVAL_ID;

export const SCENE_SCRIPTS: Record<SceneId, SceneScript> = {
  [SCENE_ID.PROLOGUE]: {
    title: '프롤로그',
    rival: null,
    lines: [
      { speaker: NARRATOR, text: '월요일 아침 9시. 십 년째 같은 자리, 같은 모니터.', art: SCENE_ART.NOTICE },
      { speaker: NARRATOR, text: '메일이 한 통 와 있다. 제목은 “조직 개편 안내”.' },
      { speaker: NARRATOR, text: '“개발 조직을 AI로 전환합니다. 그동안 수고하셨습니다.”' },
      { speaker: ME, text: '…전환? 나를?' },
      { speaker: NARRATOR, text: '내 자리엔 벌써 작은 기계가 앉아 있다.', art: SCENE_ART.INTRO },
      { speaker: ME, text: '십 년을 짰는데, 인수인계는 프롬프트 한 줄이었다.' },
      { speaker: ME, text: '퇴직금 100만 원. 갈 데는 없고, 손은 근질근질하고.' },
      { speaker: NARRATOR, text: '상자 하나 들고 나선 회사 뒷골목. 간판 없는 문이 보인다.', art: SCENE_ART.ALLEY },
      { speaker: NARRATOR, text: '착, 착. 문틈으로 불빛과 패 치는 소리가 샌다.' },
      { speaker: ME, text: '이 동네에 이런 데가 있었나…' },
      { speaker: NARRATOR, text: '문을 열자, 낯익은 얼굴들이 한꺼번에 돌아본다.', art: SCENE_ART.DEN },
      { speaker: ME, text: '…어? 다 아는 얼굴들이네.' },
      { speaker: NARRATOR, text: '먼저 잘린 인턴, 기획자, QA, CTO. 맨 안쪽엔 사장까지.' },
      { speaker: NARRATOR, text: '여기선 화투로 말한다. 돈을 다 잃은 쪽이 자리를 비운다.' },
      { speaker: ME, text: '좋아. 퇴직금을 밑천으로, 한 명씩 다 털어 주지.' },
    ],
  },
  'enter-chick': {
    title: '1번째 상대 · 병아리 인턴',
    rival: CHICK,
    lines: [
      { speaker: CHICK, text: '선배님?! 선배님도 잘리셨어요?', mood: MOOD.SHOCKED },
      { speaker: CHICK, text: '저는 입사 석 달 만에… 삐약. 화투는 어제 배웠어요!', mood: MOOD.HAPPY },
      { speaker: ME, text: '그래, 살살 하자. 점당 2,000원.' },
    ],
  },
  'exit-chick': {
    title: '병아리 인턴을 털었다',
    rival: CHICK,
    lines: [
      { speaker: CHICK, text: '제 첫 월급이… 삐약…', mood: MOOD.SHOCKED },
      { speaker: CHICK, text: '다음은 너구리 기획자님이에요. 그분, 말 바꾸기 선수예요.', mood: MOOD.IDLE },
    ],
  },
  'enter-raccoon': {
    title: '2번째 상대 · 너구리 기획자',
    rival: RACCOON,
    lines: [
      { speaker: RACCOON, text: '어이구, 개발자님. 여기서 다 뵙네.', mood: MOOD.HAPPY },
      { speaker: RACCOON, text: '룰은 간단해요. 아, 근데 중간에 좀 바뀔 수도 있어요.', mood: MOOD.GLOAT },
      { speaker: ME, text: '기획서도 그러더니.' },
    ],
  },
  'exit-raccoon': {
    title: '너구리 기획자를 털었다',
    rival: RACCOON,
    lines: [
      { speaker: RACCOON, text: '이건… 요구사항에 없던 전개인데.', mood: MOOD.SHOCKED },
      { speaker: RACCOON, text: '다음은 여우 QA예요. 그 친구는 틈만 보여요, 틈만.', mood: MOOD.IDLE },
    ],
  },
  'enter-fox': {
    title: '3번째 상대 · 여우 QA',
    rival: FOX,
    lines: [
      { speaker: FOX, text: '왔네요. 당신 코드에서 버그 찾던 그 눈으로,', mood: MOOD.IDLE },
      { speaker: FOX, text: '오늘은 당신 패에서 구멍을 찾을 거예요.', mood: MOOD.GLOAT },
      { speaker: ME, text: '재현 안 되면 버그 아니야.' },
    ],
  },
  'exit-fox': {
    title: '여우 QA를 털었다',
    rival: FOX,
    lines: [
      { speaker: FOX, text: '…재현이 되네요. 제 패배, 확인했어요.', mood: MOOD.SHOCKED },
      { speaker: FOX, text: '다음은 곰 CTO. 느려 보여도 한 방이 무거워요.', mood: MOOD.IDLE },
    ],
  },
  'enter-bear': {
    title: '4번째 상대 · 곰 CTO',
    rival: BEAR,
    lines: [
      { speaker: BEAR, text: '자네 왔나. 미안하게 됐네. 내가 말렸는데 말이야.', mood: MOOD.IDLE },
      { speaker: BEAR, text: 'AI 도입 보고서? 그건… 내가 쓰긴 했지.', mood: MOOD.SHOCKED },
      { speaker: ME, text: '그럼 미안해하지 마세요. 점당 5,000원입니다.' },
    ],
  },
  'exit-bear': {
    title: '곰 CTO를 털었다',
    rival: BEAR,
    lines: [
      { speaker: BEAR, text: '허허… 기술 부채가 이렇게 돌아오는구먼.', mood: MOOD.SHOCKED },
      { speaker: BEAR, text: '위에 사장님 계시네. 조심하게, 그 양반은 판을 사는 사람이야.', mood: MOOD.IDLE },
    ],
  },
  'enter-tiger': {
    title: '5번째 상대 · 호 사장',
    rival: TIGER,
    lines: [
      { speaker: TIGER, text: '오, 자네. 우리 회사 다녔던… 이름이 뭐였더라.', mood: MOOD.IDLE },
      { speaker: TIGER, text: '사람 대신 AI 쓰니 비용이 반이야. 경영이란 게 그런 걸세.', mood: MOOD.GLOAT },
      { speaker: ME, text: '그 아낀 돈, 오늘 제가 받아 가겠습니다.' },
    ],
  },
  'exit-tiger': {
    title: '호 사장을 털었다',
    rival: TIGER,
    lines: [
      { speaker: TIGER, text: '내, 내 돈이…! 이건 회계상 있을 수 없는 일이야!', mood: MOOD.SHOCKED },
      { speaker: TIGER, text: '좋아. 자네를 대신한 그 녀석을 부르지. 그 녀석은 지지 않아.', mood: MOOD.ANGRY },
    ],
  },
  'enter-robot': {
    title: '마지막 상대 · AI',
    rival: ROBOT,
    lines: [
      { speaker: NARRATOR, text: '방이 조용해진다. 맞은편에 작은 기계가 앉는다.', art: SCENE_ART.ROBOT },
      { speaker: ROBOT, text: '안녕하세요. 당신의 저장소로 학습했습니다.', mood: MOOD.IDLE },
      { speaker: ROBOT, text: '당신이 남긴 주석까지 전부요. “나중에 고침”이 412개였습니다.', mood: MOOD.HAPPY },
      { speaker: ME, text: '…그건 나중에 고치려고 했어.' },
      { speaker: ROBOT, text: '승률을 계산했습니다. 당신이 이길 확률은 낮습니다.', mood: MOOD.GLOAT },
      { speaker: ME, text: '확률은 됐고, 패나 돌려.' },
    ],
  },
  [SCENE_ID.ENDING]: {
    title: '엔딩',
    rival: ROBOT,
    lines: [
      { speaker: ROBOT, text: '패배를 확인했습니다. 원인 분석… 불가.', art: SCENE_ART.ENDING, mood: MOOD.SHOCKED },
      { speaker: ROBOT, text: '당신은 왜 불리한 판에서 ‘고’를 불렀습니까.', mood: MOOD.IDLE },
      { speaker: ME, text: '그냥. 될 것 같았어.' },
      { speaker: ROBOT, text: '‘그냥’. 학습 데이터에 없는 값입니다.', mood: MOOD.SHOCKED },
      { speaker: TIGER, text: '자, 자네! 다시 오게. 연봉은 두 배… 아니, 내 남은 돈 전부 줌세.', mood: MOOD.HAPPY },
    ],
    choice: {
      options: [
        {
          id: ENDING_CHOICE.RETURN,
          label: '돌아간다',
          lines: [
            { speaker: ME, text: '좋습니다. 대신 이 녀석은 제 밑으로 주세요.' },
            { speaker: ROBOT, text: '잘 부탁드립니다, 선배님.', mood: MOOD.HAPPY },
          ],
        },
        {
          id: ENDING_CHOICE.STAY,
          label: '판에 남는다',
          lines: [
            { speaker: ME, text: '됐습니다. 여기가 벌이가 더 좋아서요.' },
            { speaker: ROBOT, text: '한 판 더 하시겠습니까. 이번엔 학습했습니다.', mood: MOOD.GLOAT },
          ],
        },
      ],
      outro: [{ speaker: NARRATOR, text: '모두 꺾었어요. 이제 상대·실력·판돈을 골라 자유롭게 칠 수 있어요.' }],
    },
  },
};
