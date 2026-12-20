import { MOOD } from '@views/gostop/config/rival';
import { SCENE_ART, SPEAKER } from '@views/gostop/config/scene';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { ActSceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;
const { FOX, BEAR } = RIVAL_ID;

export const BEAR_SCENES: Record<ActSceneId<typeof BEAR>, SceneScript> = {
  'enter-bear': {
    title: '4번째 상대 · 곰 CTO',
    rival: BEAR,
    lines: [
      { speaker: BEAR, text: '자네 왔나. 미안하게 됐네.', mood: MOOD.IDLE },
      { speaker: BEAR, text: '내가 말렸는데 말이야.', mood: MOOD.IDLE },
      { speaker: FOX, text: 'AI 도입 보고서 쓰신 분이 하실 말씀인가요.', mood: MOOD.GLOAT },
      { speaker: BEAR, text: '그건… 내가 쓰긴 했지.', mood: MOOD.SHOCKED },
      { speaker: ME, text: '그럼 미안해하지 마세요. 점당 만 원입니다.' },
    ],
  },
  'first-bear': {
    title: '곰 CTO · 길게 보게',
    rival: BEAR,
    lines: [
      { speaker: BEAR, text: '허허. 자네, 예전보다 과감해졌구먼.', mood: MOOD.IDLE },
      { speaker: BEAR, text: '길게 보게. 판은 길어.', mood: MOOD.GLOAT },
      { speaker: ME, text: '저를 자를 때도 그렇게 말씀하셨죠.' },
      { speaker: BEAR, text: '…그랬지.', mood: MOOD.SHOCKED },
    ],
  },
  'half-bear': {
    title: '곰 CTO · 지워진 한 단어',
    rival: BEAR,
    lines: [
      { speaker: NARRATOR, text: '곰이 두꺼운 서류철을 꺼내 놓는다.', art: SCENE_ART.ORIGINAL },
      { speaker: BEAR, text: '내 보고서 원본일세. 묻어 둔 거지.', mood: MOOD.IDLE },
      { speaker: BEAR, text: "'개발자와 AI를 함께 쓴다'고 썼네.", mood: MOOD.IDLE },
      { speaker: BEAR, text: "사장님이 '함께'를 지웠고,", mood: MOOD.SHOCKED },
      { speaker: BEAR, text: '나는 거기 서명을 했어.', mood: MOOD.SHOCKED },
      { speaker: ME, text: '한 단어 차이로 다들 여기 있네요.' },
    ],
  },
  'exit-bear': {
    title: '곰 CTO를 털었다',
    rival: BEAR,
    lines: [
      { speaker: BEAR, text: '허허… 기술 부채가 이렇게 돌아오는구먼.', mood: MOOD.SHOCKED },
      { speaker: BEAR, text: '원본은 자네가 갖게. 쓸 데가 있을 걸세.', mood: MOOD.IDLE },
      { speaker: BEAR, text: '안쪽 방에 사장님 계시네.', mood: MOOD.IDLE },
      { speaker: BEAR, text: '그 양반은 패를 치는 사람이 아니야.', mood: MOOD.IDLE },
      { speaker: BEAR, text: '판을 사는 사람이지.', mood: MOOD.ANGRY },
    ],
  },
  'relief-bear': {
    title: '빈털터리',
    rival: BEAR,
    lines: [
      { speaker: FOX, text: '같은 실수 두 번은 버그예요. 이거 받고 저부터 다시 이겨 봐요.', mood: MOOD.IDLE },
      { speaker: ME, text: '세 번째엔 기능이라고 우길게.' },
      { speaker: BEAR, text: '다녀오게. 내 자리는 그대로 두지.', mood: MOOD.IDLE },
    ],
  },
};
