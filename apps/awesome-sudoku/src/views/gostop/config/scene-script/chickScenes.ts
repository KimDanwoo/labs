import { MOOD } from '@views/gostop/config/rival';
import { SCENE_ART, SPEAKER } from '@views/gostop/config/scene';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { ActSceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;
const { CHICK } = RIVAL_ID;

export const CHICK_SCENES: Record<ActSceneId<typeof CHICK>, SceneScript> = {
  'enter-chick': {
    title: '1번째 상대 · 병아리 인턴',
    rival: CHICK,
    lines: [
      { speaker: CHICK, text: '선배님?! 선배님도 잘리셨어요?', mood: MOOD.SHOCKED },
      { speaker: CHICK, text: '저는 입사 석 달 만에… 삐약.', mood: MOOD.IDLE },
      { speaker: ME, text: '석 달이면 수습도 안 끝났잖아.' },
      { speaker: CHICK, text: '네. 그래서 퇴직금이 20만 원이에요.', mood: MOOD.SHOCKED },
      { speaker: CHICK, text: '월세가 밀려서요. 화투는 어제 배웠어요!', mood: MOOD.HAPPY },
      { speaker: ME, text: '그래, 살살 하자. 점당 4,000원.' },
    ],
  },
  'first-chick': {
    title: '병아리 인턴 · 한 수 위',
    rival: CHICK,
    lines: [
      { speaker: CHICK, text: "어… 방금 그게 '먹는' 거죠?", mood: MOOD.SHOCKED },
      { speaker: ME, text: '그래. 넌 지금 계속 주고 있고.' },
      { speaker: CHICK, text: '선배님, 코드 리뷰 때도 이 표정이었어요.', mood: MOOD.IDLE },
      { speaker: CHICK, text: '뭔가 다 알고 있는 표정. 무서워요.', mood: MOOD.SHOCKED },
    ],
  },
  'half-chick': {
    title: '병아리 인턴 · 봉투 속 약도',
    rival: CHICK,
    lines: [
      { speaker: NARRATOR, text: '병아리가 봉투 하나를 만지작거린다.', art: SCENE_ART.ENVELOPE },
      { speaker: CHICK, text: '선배님, 퇴직금 봉투 열어 보셨어요?', mood: MOOD.IDLE },
      { speaker: CHICK, text: '제 건 안에 이 골목 약도가 있었어요.', mood: MOOD.IDLE },
      { speaker: ME, text: '…약도?' },
      { speaker: NARRATOR, text: '내 봉투를 다시 연다. 접힌 종이 한 장. 약도다.' },
      { speaker: ME, text: '누가 우리를 여기로 부른 거지.' },
    ],
  },
  'exit-chick': {
    title: '병아리 인턴을 털었다',
    rival: CHICK,
    lines: [
      { speaker: CHICK, text: '제 첫 월급이… 삐약…', mood: MOOD.SHOCKED },
      { speaker: CHICK, text: '근데 이상해요. 돈은 잃었는데 기분이 괜찮아요.', mood: MOOD.HAPPY },
      { speaker: CHICK, text: '선배님이랑 뭘 같이 한 건 처음이라서요.', mood: MOOD.HAPPY },
      { speaker: ME, text: '뒤에 앉아. 구경은 공짜야.' },
      { speaker: CHICK, text: '다음은 너구리 기획자님이에요. 말 바꾸기 선수예요.', mood: MOOD.IDLE },
    ],
  },
  'relief-chick': {
    title: '빈털터리',
    rival: CHICK,
    lines: [
      { speaker: CHICK, text: '선배님, 괜찮으세요? 저한테 지시다니…', mood: MOOD.SHOCKED },
      { speaker: NARRATOR, text: '문 앞 붕어빵 아저씨가 외상을 준다.' },
      { speaker: ME, text: '갚을게요. 팥으로 말고.' },
    ],
  },
};
