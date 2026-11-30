import type { SceneArt } from '@views/gostop/model/types/scene';

export const SCENE_ID = {
  PROLOGUE: 'prologue',
  ENDING: 'ending',
} as const;

export const SCENE_BEAT = {
  FIRST: 'first',
  HALF: 'half',
  RELIEF: 'relief',
} as const;

export const HALF_MONEY_RATIO = 0.5;
export const MAX_SCENE_QUEUE = 2;

export const SCENE_ART = {
  NOTICE: 'notice',
  INTRO: 'intro',
  ALLEY: 'alley',
  DEN: 'den',
  ROBOT: 'robot',
  ENDING: 'ending',
  FINALE: 'finale',
} as const;

export const SPEAKER = {
  NARRATOR: 'narrator',
  ME: 'me',
} as const;

export const ENDING_CHOICE = {
  RETURN: 'return',
  STAY: 'stay',
} as const;

export const SCENE_MODE = {
  STORY: 'story',
  REPLAY: 'replay',
} as const;

export const SCENE_AFTER = {
  DEAL: 'deal',
  FREE: 'free',
  NONE: 'none',
} as const;

export const SCENE_ART_IMAGE = {
  folder: '/story/',
  extension: '.webp',
  sizes: '(min-width: 1024px) 760px, 100vw',
  backdropSizes: '320px',
} as const;

export const SCENE_ART_ALT: Record<SceneArt, string> = {
  [SCENE_ART.NOTICE]:
    '월요일 아침 사무실, 모니터에 뜬 알림을 보고 굳어 버린 개발자와 수레를 밀고 들어오는 작은 로봇들 그림',
  [SCENE_ART.INTRO]: '로봇들이 줄지어 앉아 일하는 사무실을 짐 상자를 든 개발자가 혼자 걸어 나가는 그림',
  [SCENE_ART.ALLEY]: '밤의 회사 뒷골목, 상자를 든 개발자가 불빛이 새는 간판 없는 문 앞에 서 있는 그림',
  [SCENE_ART.DEN]:
    '간판 없는 방 안, 병아리·너구리·여우·곰이 화투를 치고 호랑이 사장이 뒤에 앉아 있는 판을 개발자가 문틈으로 보는 그림',
  [SCENE_ART.ROBOT]:
    '어두운 방, 등불 아래 초록 판 너머로 눈이 빛나는 작은 로봇이 화투패를 쥐고 개발자와 마주 앉은 그림',
  [SCENE_ART.ENDING]:
    '해 뜨는 거리를 개발자가 돈 보따리를 메고 걸어가고, 가게 창문에서 옛 동료들과 로봇이 손을 흔드는 그림',
  [SCENE_ART.FINALE]:
    '등불 아래 초록 판 너머에 로봇이 패를 쥐고 앉아 있고, 개발자 등 뒤로 병아리·너구리·여우·곰이 둘러앉아 응원하며, 어둠 속에 호랑이 사장이 팔짱을 끼고 선 그림',
};

export const BACKDROP_ART: SceneArt = SCENE_ART.DEN;

export const TYPE_MS = 34;

export const SCENE_KEY = {
  ADVANCE: 'advance',
  SKIP: 'skip',
} as const;

export const SCENE_KEYS: Record<string, (typeof SCENE_KEY)[keyof typeof SCENE_KEY]> = {
  Enter: SCENE_KEY.ADVANCE,
  ' ': SCENE_KEY.ADVANCE,
  Escape: SCENE_KEY.SKIP,
};

export const SCENE_TITLE_ID = 'gostop-scene-title';
export const SCENE_FOCUS_ATTRIBUTE = 'data-scene-focus';
