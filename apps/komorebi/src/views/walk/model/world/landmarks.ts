import { SCENIC_PLACES } from '@views/walk/model/world/scenicPlaces';
import { HOME, PLACE_ACTION, REGION, type Region } from '@views/walk/model/world/world';

export const LANDMARKS = [
  {
    id: 'fields',
    region: 'village',
    name: '바람이 머무는 논',
    short: '논길',
    x: 62,
    z: 51,
    icon: '芽',
    action: { kind: PLACE_ACTION.gust, label: '바람 불어 보기', caption: '바람이 논을 한 줄로 쓸고 지나간다.' },
  },
  {
    id: 'river',
    region: 'river',
    name: '물소리 다리',
    short: '강',
    x: 50,
    z: 47.7,
    icon: '川',
    action: { kind: PLACE_ACTION.skip, label: '물수제비 뜨기', caption: '퐁, 퐁, 퐁 — 돌이 세 번 튀었다!' },
  },
  {
    id: 'sea',
    region: 'coast',
    name: '여름 끝의 바다',
    short: '바다',
    x: 65,
    z: 73,
    icon: '海',
    action: { kind: PLACE_ACTION.shell, label: '조개 줍기', caption: '반짝이는 조개 하나를 주웠다.' },
  },
  {
    id: 'shrine',
    region: 'forest',
    name: '숲속의 작은 소원',
    short: '산길',
    x: 50,
    z: 57,
    icon: '山',
    action: { kind: PLACE_ACTION.bell, label: '방울 울리기', caption: '딸랑 — 방울 소리가 숲에 번진다.' },
  },
  {
    id: 'school',
    region: 'school',
    name: '방학 중인 우리 학교',
    short: '학교',
    x: 50,
    z: 39,
    icon: '校',
    action: {
      kind: PLACE_ACTION.schoolBell,
      label: '학교 종 치기',
      caption: '딩동댕 — 한산한 운동장에 종이 울린다.',
    },
  },
  {
    id: 'classroom',
    region: 'classroom',
    name: '여름방학의 우리 교실',
    short: '교실',
    x: 79,
    z: 60,
    icon: '室',
    action: {
      kind: PLACE_ACTION.book,
      label: '학급문고 펼쳐 보기',
      caption: '책장 사이에서 누군가 끼워 둔 네잎클로버가 나왔다.',
    },
  },
  {
    id: 'shops',
    region: 'shops',
    name: '골목 끝 작은 상점가',
    short: '상점가',
    x: 50,
    z: 65,
    icon: '店',
    action: { kind: PLACE_ACTION.windChime, label: '풍경 울리기', caption: '처마 끝 풍경이 짤랑짤랑 흔들린다.' },
  },
  ...SCENIC_PLACES,
] as const;
export type Landmark = (typeof LANDMARKS)[number];
export const FISHING_PIER = {
  id: 'fishing-pier',
  region: REGION.coast,
  name: '바다 낚시 부두',
  short: '낚시 부두',
  icon: '🎣',
  x: 56,
  z: 33,
};
export const HOME_AQUARIUM = {
  id: 'home-aquarium',
  region: REGION.home,
  name: '창가의 작은 수조',
  short: '우리 집 수조',
  icon: '🐠',
  x: 46,
  z: 64,
};
export const PIER_CAT = {
  id: 'pier-cat',
  region: REGION.coast,
  name: '부두의 삼색 고양이',
  short: '부두 고양이',
  icon: '🐈',
  x: 50,
  z: 34,
};
export const DESTINATIONS = [...LANDMARKS, HOME, FISHING_PIER, HOME_AQUARIUM, PIER_CAT];
export function closestLandmark(x: number, z: number, region: Region = REGION.village) {
  return LANDMARKS.find((p) => p.region === region && Math.hypot(p.x - x, p.z - z) < 3.8) ?? null;
}
