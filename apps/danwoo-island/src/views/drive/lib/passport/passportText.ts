import { PASSPORT_PAINT } from '@views/drive/config/menu';
import { PASSPORT_PAGE, type PassportPage } from '@views/drive/config/passport';
import { type IslandPlace, STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { MILESTONE, type PassportProgress, type Stamps } from '@views/drive/lib/engine/game/passportRules';
import { passportStore, type PassportToast, TOAST_KIND } from '@views/drive/model/store/passportStore';

export interface ToastCopy {
  readonly label: string;
  readonly title: string;
  readonly detail?: string;
}

const pad = (value: number): string => String(value).padStart(2, '0');

export function stampDate(at: number | null): string {
  if (at === null) return '';
  const date = new Date(at);
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
}

export function completedOn(stamps: Stamps): string {
  const times = Object.values(stamps).filter((at): at is number => at !== null);
  return times.length > 0 ? stampDate(Math.max(...times)) : '';
}

export const stampCount = ({ count, total }: PassportProgress): string => `${count}/${total}`;
export const coreCount = ({ coreCount: count, coreTotal }: PassportProgress): string => `${count}/${coreTotal}`;

export function slotLabel({ name, isCore }: IslandPlace, isStamped: boolean, at: number | null): string {
  const kind = isCore ? `${name}, 핵심` : name;
  if (!isStamped) return `${kind}, 도장 없음. 지도에서 보기`;
  const date = stampDate(at);
  return date ? `${kind}, 도장 찍음 ${date}. 지도에서 보기` : `${kind}, 도장 찍음. 지도에서 보기`;
}

const PLAIN_COPY = {
  [TOAST_KIND.issued]: (progress: PassportProgress): ToastCopy => ({
    label: `섬 여권 · 도장 ${stampCount(progress)}`,
    title: '여권을 받았어요',
    detail: '섬 곳곳에 다가가면 도장이 찍혀요',
  }),
  [TOAST_KIND.reset]: (progress: PassportProgress): ToastCopy => ({
    label: '섬 여권',
    title: `도장을 지웠어요 · ${stampCount(progress)}`,
  }),
  [TOAST_KIND.blocked]: (): ToastCopy => ({ label: '지도', title: '달리는 중에는 지도를 열 수 없어요' }),
} as const;

function stampCopy(place: IslandPlace, progress: PassportProgress, milestone: string): ToastCopy {
  if (milestone === MILESTONE.complete) {
    return {
      label: `${place.name} · 도장 ${stampCount(progress)}`,
      title: '섬 여권을 다 채웠어요',
      detail: `설정의 차량 도색에 ‘${PASSPORT_PAINT.label}’가 열렸어요`,
    };
  }
  if (milestone === MILESTONE.coreComplete) {
    return {
      label: `${place.name} · 핵심 도장 ${coreCount(progress)}`,
      title: '핵심 도장을 다 모았어요',
      detail: '지도의 여권 수첩에 3분 요약이 열렸어요',
    };
  }
  const label = place.isCore
    ? `핵심 도장 ${coreCount(progress)} · 전체 ${stampCount(progress)}`
    : `도장 꾹 · ${stampCount(progress)}`;
  return { label, title: place.name };
}

export function toastCopy(
  toast: PassportToast,
  progress: PassportProgress,
  places: readonly IslandPlace[],
): ToastCopy | null {
  if (toast.kind !== TOAST_KIND.stamp) return PLAIN_COPY[toast.kind](progress);
  const place = places.find(({ respawnName }) => respawnName === toast.place);
  return place ? stampCopy(place, progress, toast.milestone) : null;
}

export function passportPage(latestPlace: string | null): PassportPage {
  if (passportStore.getSnapshot().progress?.isComplete) return PASSPORT_PAGE.seal;
  const place = STAMP_PLACES.find(({ respawnName }) => respawnName === latestPlace);
  const isOnIslandPage = place !== undefined && !place.isCore;
  return isOnIslandPage ? PASSPORT_PAGE.island : PASSPORT_PAGE.core;
}
