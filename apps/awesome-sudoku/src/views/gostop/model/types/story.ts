import type { RIVAL_ID } from '@views/gostop/config/story';
import type { Level } from '@views/gostop/model/types/ai';
import type { Wallet } from '@views/gostop/model/types/money';
import type { SceneId } from '@views/gostop/model/types/scene';

export type RivalId = (typeof RIVAL_ID)[keyof typeof RIVAL_ID];

export interface Stage {
  rival: RivalId;
  level: Level;
  stake: number;
  money: number;
}

export type KeptMoney = Readonly<Partial<Record<RivalId, number>>>;

export interface StoryState {
  stage: number;
  seeded: number | null;
  isFinished: boolean;
  freeRival: RivalId;
  seen: readonly SceneId[];
  kept: KeptMoney;
}

export interface TableSetup {
  rival: RivalId;
  level: Level;
  stake: number;
  stage: number | null;
}

export interface PreparedTable {
  story: StoryState;
  wallet: Wallet;
}

export interface StageClear {
  cleared: RivalId;
  next: RivalId | null;
}
