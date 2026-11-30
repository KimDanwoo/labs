import { MOOD } from '@views/gostop/config/rival';
import { SCENE_ART, SPEAKER } from '@views/gostop/config/scene';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { ActSceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;
const { RACCOON, FOX } = RIVAL_ID;

export const FOX_SCENES: Record<ActSceneId<typeof FOX>, SceneScript> = {
  'enter-fox': {
    title: '3번째 상대 · 여우 QA',
    rival: FOX,
    lines: [
      { speaker: FOX, text: '왔네요.', mood: MOOD.IDLE },
      { speaker: FOX, text: '당신 코드에서 버그 찾던 그 눈으로,', mood: MOOD.IDLE },
      { speaker: FOX, text: '오늘은 당신 패에서 구멍을 찾을 거예요.', mood: MOOD.GLOAT },
      { speaker: ME, text: '재현 안 되면 버그 아니야.' },
      { speaker: RACCOON, text: '조심해요. 저 친구는 기록을 남겨요.', mood: MOOD.IDLE },
    ],
  },
  'first-fox': {
    title: '여우 QA · 기록',
    rival: FOX,
    lines: [
      { speaker: FOX, text: '흥미롭네요. 한 번은 우연이에요.', mood: MOOD.IDLE },
      { speaker: FOX, text: '두 번이면 패턴이고요. 적어 둘게요.', mood: MOOD.GLOAT },
      { speaker: ME, text: '뭘 그렇게 적어.' },
      { speaker: FOX, text: '습관이에요. 잘리기 전날까지 적었어요.', mood: MOOD.IDLE },
    ],
  },
  'half-fox': {
    title: '여우 QA · 마지막 리포트',
    rival: FOX,
    lines: [
      { speaker: NARRATOR, text: '여우가 접힌 종이 한 장을 밀어 준다.', art: SCENE_ART.REPORT },
      { speaker: FOX, text: '제 마지막 버그 리포트예요.', mood: MOOD.IDLE },
      { speaker: FOX, text: "대상은 '신규 AI 개발자'. 재현율 100%.", mood: MOOD.GLOAT },
      { speaker: ME, text: '그걸 왜 나한테.' },
      { speaker: FOX, text: '아무도 안 읽었거든요. 당신은 읽을 사람이고.', mood: MOOD.IDLE },
      { speaker: FOX, text: '단, 사장님을 이긴 다음에 펴세요.', mood: MOOD.IDLE },
    ],
  },
  'exit-fox': {
    title: '여우 QA를 털었다',
    rival: FOX,
    lines: [
      { speaker: FOX, text: '…재현이 되네요. 제 패배, 확인했어요.', mood: MOOD.SHOCKED },
      { speaker: FOX, text: '지금 읽으면 방심해요. 약속해요.', mood: MOOD.IDLE },
      { speaker: ME, text: '약속. 뒤에 앉아.' },
      { speaker: FOX, text: '다음은 곰 CTO. 느려도 한 방이 무거워요.', mood: MOOD.IDLE },
    ],
  },
  'relief-fox': {
    title: '빈털터리',
    rival: FOX,
    lines: [
      { speaker: RACCOON, text: '밑천 떨어졌네요. 자, 이거 받아요.', mood: MOOD.IDLE },
      { speaker: RACCOON, text: '대신 저랑 다시 한 판. 일정은 원래 뒤로 밀리는 거예요.', mood: MOOD.GLOAT },
      { speaker: FOX, text: '다녀오세요. 여기까지 깎은 건 그대로 둘게요.', mood: MOOD.GLOAT },
    ],
  },
};
