import type { RandomInt } from '@shared/lib/random';
import { AI_PROFILE, LEVEL } from '@views/gostop/config/ai';
import { GAME_ACTION, PHASE, SIDE } from '@views/gostop/config/game';
import { shouldGo, turnAction } from '@views/gostop/lib/ai';
import { rivalOf } from '@views/gostop/lib/cards';
import { netPointsOf } from '@views/gostop/lib/money';
import { gameReducer } from '@views/gostop/model/reducer/gameReducer';
import type { GameAction, GameState, Side } from '@views/gostop/model/types/gostop';

function shuffled(ids: readonly number[], random: RandomInt): number[] {
  const cards = [...ids];
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const target = random(index + 1);
    [cards[index], cards[target]] = [cards[target] ?? 0, cards[index] ?? 0];
  }
  return cards;
}

function guessedWorld(state: GameState, side: Side, random: RandomInt): GameState {
  const rival = rivalOf(side);
  const rivalSize = state.table.hands[rival].length;
  const unseen = shuffled([...state.table.hands[rival], ...state.table.deck], random);
  return {
    ...state,
    table: {
      ...state.table,
      hands: { ...state.table.hands, [rival]: unseen.slice(0, rivalSize) },
      deck: unseen.slice(rivalSize),
    },
  };
}

function nextAction(state: GameState, random: RandomInt): GameAction {
  const side = state.turn;
  if (state.phase !== PHASE.DECIDE) return turnAction(state, side, random, LEVEL.NORMAL);
  return { type: shouldGo(state, side, LEVEL.NORMAL) ? GAME_ACTION.GO : GAME_ACTION.STOP, side };
}

function playedOut(state: GameState, side: Side, random: RandomInt): number {
  let current = state;
  while (current.phase !== PHASE.OVER) current = gameReducer(current, nextAction(current, random));
  const { result } = current;
  if (!result) return 0;
  const mine = netPointsOf(result);
  return side === SIDE.ME ? mine : -mine;
}

const worldsOf = (state: GameState, side: Side, random: RandomInt): GameState[] =>
  Array.from({ length: AI_PROFILE[LEVEL.EXPERT].playouts }, () => guessedWorld(state, side, random));

const meanOutcome = (worlds: readonly GameState[], side: Side, random: RandomInt, action: GameAction): number =>
  worlds.reduce((sum, world) => sum + playedOut(gameReducer(world, action), side, random), 0) / worlds.length;

export function searchGo(state: GameState, side: Side, random: RandomInt): boolean {
  const worlds = worldsOf(state, side, random);
  const goValue = meanOutcome(worlds, side, random, { type: GAME_ACTION.GO, side });
  const stopValue = meanOutcome(worlds, side, random, { type: GAME_ACTION.STOP, side });
  return goValue > stopValue;
}
