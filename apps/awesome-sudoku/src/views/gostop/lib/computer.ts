import type { RandomInt } from '@shared/lib/random';
import { AI_PROFILE, DEFAULT_LEVEL } from '@views/gostop/config/ai';
import { GAME_ACTION, PHASE, SIDE } from '@views/gostop/config/game';
import { shouldGo, turnAction } from '@views/gostop/lib/ai';
import { searchGo } from '@views/gostop/lib/aiSearch';
import type { Level } from '@views/gostop/model/types/ai';
import type { GameAction, GameState, Side } from '@views/gostop/model/types/gostop';

export function levelGo(state: GameState, side: Side, random: RandomInt, level: Level): boolean {
  const shouldSearch = AI_PROFILE[level].playouts > 0;
  return shouldSearch ? searchGo(state, side, random) : shouldGo(state, side, level);
}

export function computerAction(state: GameState, random: RandomInt, level: Level = DEFAULT_LEVEL): GameAction {
  const side = SIDE.COMPUTER;
  if (state.phase === PHASE.CHONGTONG) return { type: GAME_ACTION.CHONGTONG, side, claim: true };
  if (state.phase !== PHASE.DECIDE) return turnAction(state, side, random, level);
  return { type: levelGo(state, side, random, level) ? GAME_ACTION.GO : GAME_ACTION.STOP, side };
}
