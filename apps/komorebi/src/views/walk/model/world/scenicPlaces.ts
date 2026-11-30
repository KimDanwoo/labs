import { REGION, type Point, type Region } from '@views/walk/model/world/world';

const SCENIC_SEATS: Partial<Record<Region, { point?: Point }>> = {
  [REGION.busStop]: { point: { x: 27.8, z: 57 } },
  [REGION.shallows]: {},
};

export function scenicSeat(region: Region): { point?: Point } | undefined {
  return SCENIC_SEATS[region];
}

export const SCENIC_PLACES = [
  {
    id: REGION.busStop,
    region: REGION.busStop,
    name: '마을 어귀 버스정류장',
    short: '버스정류장',
    x: 31,
    z: 64,
    icon: '停',
    observe: {
      label: '정류장에서 쉬기',
      heading: Math.PI / 2,
      rainLabel: '처마 밑에서 비 피하기',
    },
  },
  {
    id: REGION.platform,
    region: REGION.platform,
    name: '마을 끝 작은 평상',
    short: '작은 평상',
    x: 62,
    z: 62,
    icon: '木',
    observe: { label: '평상 곁에 머물기', heading: Math.PI },
  },
  {
    id: REGION.shallows,
    region: REGION.shallows,
    name: '징검다리 아래 여울',
    short: '얕은 여울',
    x: 48,
    z: 72,
    icon: '水',
    observe: { label: '여울 물소리 듣기', heading: Math.PI },
  },
  {
    id: REGION.hill,
    region: REGION.hill,
    name: '언덕 위 감나무',
    short: '감나무 언덕',
    x: 58,
    z: 55,
    icon: '丘',
    observe: { label: '언덕에서 마을 바라보기', heading: -Math.PI / 2 },
  },
  {
    id: REGION.lighthouse,
    region: REGION.lighthouse,
    name: '방파제 끝 빨간 등대',
    short: '빨간 등대',
    x: 68,
    z: 41,
    icon: '燈',
    observe: { label: '등대 앞에서 파도 보기', heading: Math.PI },
  },
] as const;

export type ScenicPlace = (typeof SCENIC_PLACES)[number];
export type ScenicRegion = ScenicPlace['region'];
