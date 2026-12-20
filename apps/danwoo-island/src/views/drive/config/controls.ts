export interface KeyControl {
  keys: readonly string[];
  joiner: string;
  action: string;
}

export type GamepadControl =
  | { kind: 'paired'; xbox: string; playstation: string; action: string }
  | { kind: 'shared'; key: string; action: string };

export const KEYBOARD_CONTROLS: readonly KeyControl[] = [
  { keys: ['WASD', '방향키'], joiner: ' 또는 ', action: '이동' },
  { keys: ['SHIFT'], joiner: '', action: '부스트' },
  { keys: ['왼쪽 CTRL', 'B'], joiner: ' 또는 ', action: '브레이크' },
  { keys: ['ENTER'], joiner: '', action: '상호작용' },
  { keys: ['G'], joiner: '', action: '비행·착륙 (날면서 SPACE 상승, B 하강)' },
  { keys: ['M'], joiner: '', action: '지도' },
  { keys: ['L'], joiner: '', action: '음소거' },
  { keys: ['R'], joiner: '', action: '가까운 복귀 지점으로' },
  { keys: ['왼쪽 클릭 (드래그)'], joiner: '', action: '카메라 이동' },
];

export const TOUCH_CONTROLS: readonly KeyControl[] = [
  { keys: ['한 손가락'], joiner: '', action: '차 움직이기' },
  { keys: ['두 손가락'], joiner: '', action: '카메라 이동·확대' },
  { keys: ['화면 세 번 탭'], joiner: '', action: '비행·착륙' },
];

export const GAMEPAD_CONTROLS: readonly GamepadControl[] = [
  { kind: 'paired', xbox: 'B', playstation: '○', action: '부스트' },
  { kind: 'paired', xbox: 'X', playstation: '□', action: '브레이크·비행 중 하강' },
  { kind: 'paired', xbox: 'Y', playstation: '△', action: '비행 중 상승' },
  { kind: 'paired', xbox: 'A', playstation: '×', action: '상호작용·나가기' },
  { kind: 'paired', xbox: 'RT', playstation: 'R2', action: '가속' },
  { kind: 'paired', xbox: 'LT', playstation: 'L2', action: '후진' },
  { kind: 'shared', key: '왼쪽 스틱', action: '조향' },
  { kind: 'shared', key: '오른쪽 스틱', action: '카메라 이동' },
  { kind: 'shared', key: '오른쪽 스틱 누르기', action: '비행·착륙 (레이스 중엔 확대·축소)' },
  { kind: 'shared', key: 'Select', action: '가까운 복귀 지점으로' },
  { kind: 'shared', key: 'Start', action: '일시정지' },
];

export const CONTROL_TABS = [
  { name: 'mouse-keyboard', label: '키보드·마우스', icon: 'keyboard' },
  { name: 'touch', label: '모바일·태블릿', icon: 'touch' },
  { name: 'gamepad', label: '게임패드', icon: 'gamepad' },
] as const;

export type ControlTab = (typeof CONTROL_TABS)[number];
