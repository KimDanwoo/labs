import { SCENE_ART, SCENE_ID, SPEAKER } from '@views/gostop/config/scene';
import { BEAR_SCENES } from '@views/gostop/config/scene-script/bearScenes';
import { CHICK_SCENES } from '@views/gostop/config/scene-script/chickScenes';
import { FOX_SCENES } from '@views/gostop/config/scene-script/foxScenes';
import { RACCOON_SCENES } from '@views/gostop/config/scene-script/raccoonScenes';
import { ROBOT_SCENES } from '@views/gostop/config/scene-script/robotScenes';
import { TIGER_SCENES } from '@views/gostop/config/scene-script/tigerScenes';
import type { SceneId, SceneScript } from '@views/gostop/model/types/scene';

const { NARRATOR, ME } = SPEAKER;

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
  ...CHICK_SCENES,
  ...RACCOON_SCENES,
  ...FOX_SCENES,
  ...BEAR_SCENES,
  ...TIGER_SCENES,
  ...ROBOT_SCENES,
};
