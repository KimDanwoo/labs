import type { AreaKey, Point } from '@views/drive/lib/engine/game/world/layout/islandLayout';

interface PlaceLandmark {
  readonly area: AreaKey;
  readonly offset: Point;
  readonly radius: number;
  readonly standoff: number;
}

export interface IslandPlace {
  name: string;
  respawnName: string;
  description: string;
  isCore?: boolean;
  pointText?: string;
  pointKey?: string;
  approach?: number;
  standoff?: number;
  landmark?: PlaceLandmark;
  highlight?: string;
}

export const START_PLACE = 'beachStart';
export const BEACH_GOAL_PLACE = 'beachGoal';
export const SOCIAL_POINT_KEY = 'social';
export const BONFIRE_POINT_TEXT = '모닥불 · 물건 정리';
export const PROJECTS_POINT_TEXT = '유리병 편지';
export const CAREER_POINT_TEXT = '항해일지 펼치기';

export const ISLAND_PLACES: readonly IslandPlace[] = [
  {
    name: '유리병 해변',
    respawnName: 'projects',
    description: '해안에 떠밀려 온 유리병 편지',
    isCore: true,
    pointText: PROJECTS_POINT_TEXT,
    highlight: '섬 둘레 물가에 떠밀려 온 유리병을 찾아 열면, 만든 프로젝트가 한 장씩 적혀 있어요',
  },
  {
    name: '등대 항해일지',
    respawnName: 'career',
    description: '등대지기의 책상에 놓인 항해일지',
    isCore: true,
    pointText: CAREER_POINT_TEXT,
    approach: 1.57,
    highlight:
      '섬 한가운데 등대지기 책상에서 항해일지를 펼치면 소개와 다섯 갈래 항로를 넘겨 보고, 마지막 장에서 이력서 전문을 열어요. 밤이면 등불이 켜져요',
  },
  {
    name: '최신 글 게시판',
    respawnName: 'behindTheScene',
    description: 'danwoo.dev 최신 글',
    isCore: true,
    pointText: '최신 글 보기',
    approach: 0,
    highlight: 'danwoo.dev에 올라온 최신 글 제목을 훑고 읽고 싶은 글로 건너가요',
  },
  {
    name: 'Danwoo Lab',
    respawnName: 'lab',
    description: 'Danwoo Lab 입구',
    isCore: true,
    pointText: 'Danwoo Lab',
    highlight: '프로젝트를 한곳에 모아 둔 lab.danwoo.dev로 들어가는 문이에요',
  },
  {
    name: '소셜',
    respawnName: 'social',
    description: 'GitHub·블로그·SoundCloud',
    pointKey: SOCIAL_POINT_KEY,
    approach: 1.57,
    highlight: 'GitHub·블로그·SoundCloud·이력서·Danwoo Lab 표지판이 한데 모여 있고 바람개비도 돌려 볼 수 있어요',
  },
  {
    name: '동쪽 해안 서킷',
    respawnName: 'circuit',
    description: '해안을 따라 한 바퀴 기록 재기',
    pointText: '출발!',
    highlight: '동쪽 바닷가를 끼고 도는 한 바퀴 기록 주행. 물 위 점프를 넘고 내 최고 기록 유령과 겨뤄요',
  },
  {
    name: '비치볼 골대',
    respawnName: BEACH_GOAL_PLACE,
    description: '비치볼을 밀어 골 넣기',
    landmark: { area: 'beachGoal', offset: [0, 1.75], radius: 10, standoff: 9.5 },
    highlight: '커다란 비치볼을 차로 밀어 골대에 넣으면 점수판이 올라가요',
  },
  {
    name: '쥬크박스',
    respawnName: 'jukebox',
    description: '섬에 흐르는 음악 고르기',
    pointText: '쥬크박스',
    approach: 1.57,
    highlight: 'SoundCloud에 올려 둔 곡 가운데 섬에 틀 음악을 직접 골라요',
  },
  {
    name: '폭포',
    respawnName: 'achievements',
    description: '폭포 아래 쉼터',
    landmark: { area: 'achievements', offset: [-2, -7.5], radius: 5.5, standoff: 3 },
    highlight: '절벽에서 떨어지는 폭포와 물보라. 잠깐 세워 두고 물소리를 들어요',
  },
  {
    name: '모닥불',
    respawnName: 'bonfire',
    description: '해변 모닥불',
    pointText: BONFIRE_POINT_TEXT,
    approach: 2.36,
    highlight: '장작불이 타닥타닥 타오르는 해변. 불 곁에서 흩어 놓은 물건을 한 번에 제자리로 돌려요',
  },
  {
    name: '조작법',
    respawnName: 'controls',
    description: '조작법 안내판',
    pointText: '조작법',
    highlight: '키보드·터치·게임패드 조작을 한눈에. 부스트·브레이크·복귀도 여기 적혀 있어요',
  },
  {
    name: '썰물 섬',
    respawnName: 'ebbIslet',
    description: '물이 빠지면 길이 드러나는 눈 덮인 섬',
    landmark: { area: 'landing', offset: [-49.5, 12.5], radius: 7, standoff: 4 },
    highlight:
      '출발점 서쪽 샤워장 옆 빨간 밸브를 돌리면 바닷물이 빠지며 모래길이 드러나요. 건너가면 눈 내리는 작은 등대 섬이에요',
  },
  { name: '출발점', respawnName: START_PLACE, description: '처음 출발한 해변' },
];

export const STAMP_PLACES: readonly IslandPlace[] = ISLAND_PLACES.filter(
  ({ respawnName }) => respawnName !== START_PLACE,
);
