import type { LEVEL } from '@views/gostop/config/ai';

export type Level = (typeof LEVEL)[keyof typeof LEVEL];

export interface AiProfile {
  blunderPercent: number;
  readsTable: boolean;
  playouts: number;
  goMinMoves: number;
  goMaxRivalScore: number;
}
