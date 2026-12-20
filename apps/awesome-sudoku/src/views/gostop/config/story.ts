import { LEVEL } from '@views/gostop/config/ai';
import type { RivalId, Stage } from '@views/gostop/model/types/story';

export const RIVAL_ID = {
  CHICK: 'chick',
  RACCOON: 'raccoon',
  FOX: 'fox',
  BEAR: 'bear',
  TIGER: 'tiger',
  ROBOT: 'robot',
} as const;

export const RIVAL_NAMES: Record<RivalId, string> = {
  [RIVAL_ID.CHICK]: '병아리 인턴',
  [RIVAL_ID.RACCOON]: '너구리 기획자',
  [RIVAL_ID.FOX]: '여우 QA',
  [RIVAL_ID.BEAR]: '곰 CTO',
  [RIVAL_ID.TIGER]: '호 사장',
  [RIVAL_ID.ROBOT]: 'AI',
};

export const STAGES: readonly Stage[] = [
  { rival: RIVAL_ID.CHICK, level: LEVEL.EASY, stake: 4000, money: 200_000 },
  { rival: RIVAL_ID.RACCOON, level: LEVEL.NORMAL, stake: 6000, money: 300_000 },
  { rival: RIVAL_ID.FOX, level: LEVEL.NORMAL, stake: 8000, money: 500_000 },
  { rival: RIVAL_ID.BEAR, level: LEVEL.HARD, stake: 10_000, money: 800_000 },
  { rival: RIVAL_ID.TIGER, level: LEVEL.HARD, stake: 16_000, money: 1_400_000 },
  { rival: RIVAL_ID.ROBOT, level: LEVEL.EXPERT, stake: 20_000, money: 2_000_000 },
];

export const STORY_RELIEF_POINTS = 50;
const PERCENT = 100;
export const STORY_TIP_PERCENT = 20;
export const REMATCH_MONEY_PERCENT = 50;
export const STORY_TIP_RATIO = STORY_TIP_PERCENT / PERCENT;
export const REMATCH_MONEY_RATIO = REMATCH_MONEY_PERCENT / PERCENT;
export const FREE_RIVAL: RivalId = RIVAL_ID.TIGER;
