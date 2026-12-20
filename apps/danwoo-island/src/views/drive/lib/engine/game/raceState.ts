import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { CIRCUIT_STATE } from '@views/drive/lib/engine/game/world/areas/circuitRaceState';

const INTRO_FILTER = 'intro';

export function isRacing(): boolean {
  const game = getGame();
  if (!game.has('world')) return false;
  return game.world.areas?.circuit?.isRacing ?? false;
}

export function isRaceActive(): boolean {
  const game = getGame();
  if (!game.has('world')) return false;
  return isRacing() || game.world.areas?.circuit?.state === CIRCUIT_STATE.ending;
}

export function isDriveStarted(): boolean {
  const game = getGame();
  return !game.inputs.filters.has(INTRO_FILTER) && game.world.intro === null;
}
