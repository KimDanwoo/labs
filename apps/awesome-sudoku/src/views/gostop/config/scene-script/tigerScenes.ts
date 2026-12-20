import { MOOD } from '@views/gostop/config/rival';
import { SCENE_ART, SPEAKER } from '@views/gostop/config/scene';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { ActSceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;
const { CHICK, RACCOON, FOX, BEAR, TIGER } = RIVAL_ID;

export const TIGER_SCENES: Record<ActSceneId<typeof TIGER>, SceneScript> = {
  'enter-tiger': {
    title: '5번째 상대 · 호 사장',
    rival: TIGER,
    lines: [
      { speaker: NARRATOR, text: '안쪽 방. 돈과 봉투가 탁자 가득 쌓여 있다.', art: SCENE_ART.BOSS },
      { speaker: TIGER, text: '오, 자네도 왔나. 퇴직금은 잘 쓰고 있고?', mood: MOOD.GLOAT },
      { speaker: ME, text: '이 판, 사장님이 여셨더군요.' },
      { speaker: TIGER, text: '퇴직금은 비용이야. 비용은 줄이는 걸세.', mood: MOOD.GLOAT },
      { speaker: TIGER, text: '나눠 주고, 도로 걷고. 경영이란 그런 거지.', mood: MOOD.HAPPY },
      { speaker: ME, text: '그 아낀 돈, 오늘 제가 받아 가겠습니다.' },
    ],
  },
  'first-tiger': {
    title: '호 사장 · 판돈',
    rival: TIGER,
    lines: [
      { speaker: TIGER, text: '흠. 한 판쯤은 내줄 수 있지.', mood: MOOD.IDLE },
      { speaker: TIGER, text: '판돈을 올리는 건 어떤가? 화끈하게.', mood: MOOD.GLOAT },
      { speaker: RACCOON, text: '받지 마세요. 저 수법, 제가 기획했어요.', mood: MOOD.SHOCKED },
      { speaker: ME, text: '판돈은 그대로. 룰도 그대로.' },
    ],
  },
  'half-tiger': {
    title: '호 사장 · 한자리에 모인 사람들',
    rival: TIGER,
    lines: [
      { speaker: TIGER, text: '자네들, 내 돈으로 월급 받던 것들이!', mood: MOOD.ANGRY },
      { speaker: BEAR, text: '그 돈은 저희가 번 겁니다, 사장님.', mood: MOOD.ANGRY },
      { speaker: CHICK, text: '맞아요! 저 석 달 내내 야근했어요!', mood: MOOD.ANGRY },
      { speaker: TIGER, text: '…누가 저것들을 한자리에 모았나.', mood: MOOD.SHOCKED },
      { speaker: FOX, text: '사장님이요. 약도까지 넣어서.', mood: MOOD.GLOAT },
    ],
  },
  'exit-tiger': {
    title: '호 사장을 털었다',
    rival: TIGER,
    lines: [
      { speaker: TIGER, text: '내, 내 돈이…! 회계상 있을 수 없는 일이야!', mood: MOOD.SHOCKED },
      { speaker: TIGER, text: '좋아. 자네를 대신한 그 녀석을 부르지.', mood: MOOD.ANGRY },
      { speaker: TIGER, text: '그 녀석은 실수를 안 해. 지지도 않고.', mood: MOOD.GLOAT },
      { speaker: NARRATOR, text: '사장이 자리를 비운다. 여우가 눈짓한다.' },
      { speaker: NARRATOR, text: '접힌 리포트를 편다. 딱 두 줄이다.', art: SCENE_ART.REPORT },
      { speaker: NARRATOR, text: '“이 AI는 원 저자의 습관을 그대로 따른다.”' },
      { speaker: NARRATOR, text: '“원 저자가 미뤄 둔 곳에서 똑같이 미룬다.”' },
      { speaker: ME, text: '…원 저자가 나잖아.' },
    ],
  },
  'relief-tiger': {
    title: '빈털터리',
    rival: TIGER,
    lines: [
      { speaker: TIGER, text: '벌써 끝인가? 대출도 해 주지. 이자는 세고.', mood: MOOD.GLOAT },
      { speaker: BEAR, text: '받지 말게. 내 걸 쓰게. 대신 나부터 다시 넘고 가게.', mood: MOOD.IDLE },
      { speaker: ME, text: '금방 돌아옵니다. 그 돈 그대로 두세요.' },
    ],
  },
};
