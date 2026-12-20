import type { GameState, Side } from '@views/gostop/model/types/gostop';

export const bombPassesFor = (playedCount: number): number => playedCount - 1;

export const movesLeft = (state: GameState, side: Side): number => state.table.hands[side].length + state.passes[side];
