import type { Action } from '@views/drive/lib/engine/game/inputs/inputTypes';
import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { RESTART_ACTION } from '@views/drive/lib/engine/game/world/areas/circuitConfig';
import { type CircuitHud, HOLD_MILLISECONDS } from '@views/drive/lib/engine/game/world/areas/circuitHud';

interface ResetHandlers {
  isRacing: () => boolean;
  onCheckpoint: () => void;
  onRestart: () => void;
}

export function listenResetAction(game: Area['game'], hud: CircuitHud, handlers: ResetHandlers): () => void {
  let holdTimeout: number | null = null;
  const settle = (): boolean => {
    const wasHolding = holdTimeout !== null;
    if (holdTimeout !== null) window.clearTimeout(holdTimeout);
    holdTimeout = null;
    hud.setHolding(false);
    return wasHolding;
  };
  const press = (): void => {
    const isIdle = handlers.isRacing() && holdTimeout === null;
    if (!isIdle) return;
    hud.setHolding(true);
    holdTimeout = window.setTimeout(() => {
      settle();
      if (handlers.isRacing()) handlers.onRestart();
    }, HOLD_MILLISECONDS);
  };
  const release = (): void => {
    if (!settle()) return;
    if (handlers.isRacing()) handlers.onCheckpoint();
  };

  game.inputs.addActions([RESTART_ACTION]);
  game.inputs.events.on(RESTART_ACTION.name, (action: Action) => (action.active ? press() : release()));
  const button = hud.resetButton;
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', settle);
  button.addEventListener('pointerleave', settle);
  button.addEventListener('contextmenu', (event) => event.preventDefault());
  return settle;
}
