export const SIDE = {
  ME: 'me',
  COMPUTER: 'computer',
} as const;

export const PHASE = {
  READY: 'ready',
  PLAY: 'play',
  CHOOSE: 'choose',
  DECIDE: 'decide',
  CHONGTONG: 'chongtong',
  OVER: 'over',
} as const;

export const GAME_ACTION = {
  DEAL: 'deal',
  PLAY: 'play',
  CHOOSE: 'choose',
  PASS: 'pass',
  GO: 'go',
  STOP: 'stop',
  GUKJIN: 'gukjin',
  CHONGTONG: 'chongtong',
  RESET: 'reset',
} as const;

export const CHOICE_SOURCE = {
  PLAYED: 'played',
  FLIPPED: 'flipped',
} as const;

export const TURN_EVENT = {
  JJOK: 'jjok',
  PPUK: 'ppuk',
  TTADAK: 'ttadak',
  COLLECT: 'collect',
  SWEEP: 'sweep',
  SHAKE: 'shake',
  BOMB: 'bomb',
  JA_PPUK: 'jaPpuk',
  FIRST_PPUK: 'firstPpuk',
  CHAIN_PPUK: 'chainPpuk',
  THREE_PPUK: 'threePpuk',
  BONUS: 'bonus',
} as const;

export const WIN_KIND = {
  THREE_PPUK: 'threePpuk',
  CHONGTONG: 'chongtong',
} as const;

export const STEALING_EVENTS: ReadonlySet<string> = new Set([
  TURN_EVENT.JJOK,
  TURN_EVENT.TTADAK,
  TURN_EVENT.COLLECT,
  TURN_EVENT.SWEEP,
  TURN_EVENT.BOMB,
  TURN_EVENT.JA_PPUK,
]);

export const DOUBLING_EVENTS: ReadonlySet<string> = new Set([TURN_EVENT.SHAKE, TURN_EVENT.BOMB]);

export const SHAKE_HAND_COUNT = 3;

export const HAND_SIZE = 10;
export const FLOOR_SIZE = 8;
export const COMPUTER_DELAY_MS = 700;
export const KEYBOARD_CLICK_DETAIL = 0;
