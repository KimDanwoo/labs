import type { JOSA } from '@views/gostop/config/josa';
import type { StageClear, TableSetup } from '@views/gostop/model/types/story';

export type FinalSound = 'none' | 'rieul' | 'other';
export type JosaForm = 'coda' | 'open' | 'rieul';
export type Josa = (typeof JOSA)[keyof typeof JOSA];

export interface RivalCopy {
  name: string;
  subject: string;
  turn: string;
  turnLine: string;
  purse: string;
  capturedLabel: string;
  finalPoints: string;
  passes: string;
  cappedGain: string;
  stopCapped: string;
  allInLine: string;
  refillNote: string;
  normalHint: string;
  clearTitle: string;
  rematch: string;
  versus: string;
}

export interface TableVoice {
  rival: RivalCopy;
  setup: TableSetup;
  stageClear: StageClear | null;
}
