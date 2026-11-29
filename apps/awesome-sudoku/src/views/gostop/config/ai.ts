import type { AiProfile, Level } from '@views/gostop/model/types/ai';

export const GIVE_AWAY_PENALTY = 0.5;
export const STEAL_VALUE = 1;
export const GO_MIN_CARDS_LEFT = 3;
export const GO_MAX_RIVAL_SCORE = 3;

export const LEVEL = {
  EASY: 'easy',
  NORMAL: 'normal',
  HARD: 'hard',
  EXPERT: 'expert',
} as const;

export const DEFAULT_LEVEL: Level = LEVEL.NORMAL;

export const AI_PROFILE: Record<Level, AiProfile> = {
  [LEVEL.EASY]: { blunderPercent: 35, readsTable: false, playouts: 0, goMinMoves: 6, goMaxRivalScore: 0 },
  [LEVEL.NORMAL]: {
    blunderPercent: 0,
    readsTable: false,
    playouts: 0,
    goMinMoves: GO_MIN_CARDS_LEFT,
    goMaxRivalScore: GO_MAX_RIVAL_SCORE,
  },
  [LEVEL.HARD]: { blunderPercent: 0, readsTable: true, playouts: 0, goMinMoves: 2, goMaxRivalScore: 4 },
  [LEVEL.EXPERT]: { blunderPercent: 0, readsTable: true, playouts: 60, goMinMoves: 2, goMaxRivalScore: 4 },
};

export const PERCENT = 100;
export const SET_WEIGHT = 1.2;
export const SET_THREAT_COUNT = 2;
