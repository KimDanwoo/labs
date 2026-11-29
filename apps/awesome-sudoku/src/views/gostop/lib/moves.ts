import type { GameState, Side } from '@views/gostop/model/types/gostop';

export const movesLeft = (state: GameState, side: Side): number => state.table.hands[side].length + state.passes[side];
