import { MOOD } from '@views/gostop/config/rival';
import { SCENE_ART, SPEAKER } from '@views/gostop/config/scene';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { ActSceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;
const { CHICK, RACCOON } = RIVAL_ID;

export const RACCOON_SCENES: Record<ActSceneId<typeof RACCOON>, SceneScript> = {
  'enter-raccoon': {
    title: '2번째 상대 · 너구리 기획자',
    rival: RACCOON,
    lines: [
      { speaker: RACCOON, text: '어이구, 개발자님. 여기서 다 뵙네.', mood: MOOD.HAPPY },
      { speaker: RACCOON, text: '저요? 이 판에서 제일 오래 버텼죠.', mood: MOOD.GLOAT },
      { speaker: RACCOON, text: '룰은 간단해요. 아, 중간에 좀 바뀔 수도 있어요.', mood: MOOD.GLOAT },
      { speaker: ME, text: '기획서도 그러더니.' },
      { speaker: CHICK, text: '선배님, 저분 말은 끝까지 듣고 믿으세요.', mood: MOOD.IDLE },
    ],
  },
  'first-raccoon': {
    title: '너구리 기획자 · 1차 스펙',
    rival: RACCOON,
    lines: [
      { speaker: RACCOON, text: '아, 이건 1차 스펙이라 그래요.', mood: MOOD.SHOCKED },
      { speaker: RACCOON, text: '2차에서는 제가 이기는 걸로 잡혀 있어요.', mood: MOOD.HAPPY },
      { speaker: ME, text: '일정은 늘 밀리던데.' },
    ],
  },
  'half-raccoon': {
    title: '너구리 기획자 · 일정표',
    rival: RACCOON,
    lines: [
      { speaker: NARRATOR, text: '너구리가 가방에서 긴 종이를 꺼낸다.', art: SCENE_ART.SCHEDULE },
      { speaker: RACCOON, text: '하나만 솔직히 말할게요.', mood: MOOD.IDLE },
      { speaker: RACCOON, text: '구조조정 일정표, 그거 제가 짰어요.', mood: MOOD.SHOCKED },
      { speaker: RACCOON, text: '제 이름도 거기 있는 줄은 몰랐고요.', mood: MOOD.SHOCKED },
      { speaker: ME, text: '마지막 줄에 동그라미는 뭐죠.' },
      { speaker: RACCOON, text: "'퇴직금 회수'. 장소는… 이 골목이에요.", mood: MOOD.IDLE },
    ],
  },
  'exit-raccoon': {
    title: '너구리 기획자를 털었다',
    rival: RACCOON,
    lines: [
      { speaker: RACCOON, text: '이건… 요구사항에 없던 전개인데.', mood: MOOD.SHOCKED },
      { speaker: RACCOON, text: '좋아요. 이번엔 말 안 바꿀게요. 졌어요.', mood: MOOD.IDLE },
      { speaker: ME, text: '뒤에 앉으세요. 수법은 다 불고.' },
      { speaker: CHICK, text: '기획자님, 여기 방석 있어요!', mood: MOOD.HAPPY },
      { speaker: RACCOON, text: '다음은 여우 QA예요. 틈만 보여요, 틈만.', mood: MOOD.IDLE },
    ],
  },
  'relief-raccoon': {
    title: '빈털터리',
    rival: RACCOON,
    lines: [
      { speaker: CHICK, text: '선배님, 제 남은 돈 써요. 월세는 다음 달에…', mood: MOOD.SHOCKED },
      { speaker: CHICK, text: '대신 저랑 한 판 더 쳐요. 몸부터 풀고 가요!', mood: MOOD.HAPPY },
      { speaker: ME, text: '이자 쳐서 갚는다.' },
      { speaker: RACCOON, text: '기다리죠. 제 머니는 그대로 둘게요.', mood: MOOD.GLOAT },
    ],
  },
};
