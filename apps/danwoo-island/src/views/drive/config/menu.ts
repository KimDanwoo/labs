export const MENU_SECTIONS = [
  { name: 'home', label: '홈', icon: 'home' },
  { name: 'options', label: '설정', icon: 'settings' },
  { name: 'controls', label: '조작법', icon: 'gamepad' },
  { name: 'circuit', label: '서킷', icon: 'flag' },
] as const;

export type MenuSection = (typeof MENU_SECTIONS)[number];
export type MenuSectionName = MenuSection['name'];

export const ISLAND_MARK_ASSET = 'ui/islandMark.webp';

export const BLOG_URL = 'https://danwoo.dev/';

export const ORIGIN_URL = 'https://github.com/brunosimon/folio-2025';

export const QUALITY_CHOICE = { auto: 'auto', high: 'high', low: 'low' } as const;

export const PAINT_OPTIONS = [
  { value: 'coral', label: '코랄' },
  { value: 'black', label: '검정' },
  { value: 'orange', label: '오렌지' },
  { value: 'white', label: '아이보리' },
  { value: 'red', label: '빨강' },
  { value: 'flames', label: '불꽃' },
  { value: 'abyssal', label: '별빛' },
] as const;

export const PASSPORT_PAINT = {
  value: 'passport',
  label: '여권 잉크',
  lockedLabel: '여권 잉크 — 도장을 다 모으면 열려요',
} as const;

export const TOUCH_BUTTONS = [
  { name: 'interact', label: '확인', description: '가까운 것 확인하기', look: 'btn btn-float btn-primary' },
  { name: 'unstuck', label: '빼내기', description: '차를 가까운 복귀 지점으로 빼내기', look: 'btn btn-float' },
] as const;

export const CIRCUIT_ACTIONS = [
  { hook: 'js-button-restart', icon: 'restart', label: '다시 시작' },
  { hook: 'js-button-end', icon: 'flag', label: '그만하기' },
  { hook: 'js-button-controls', icon: 'gamepad', label: '조작법' },
] as const;
