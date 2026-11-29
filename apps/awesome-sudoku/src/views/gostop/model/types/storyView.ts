import type { RivalId } from '@views/gostop/model/types/story';

export type RungState = 'passed' | 'current' | 'locked';

export interface Rung {
  rival: RivalId;
  name: string;
  lines: readonly string[];
  state: RungState;
}

export interface StageMark {
  current: number;
  total: number;
}

export interface LadderStat {
  label: string;
  value: string;
}
