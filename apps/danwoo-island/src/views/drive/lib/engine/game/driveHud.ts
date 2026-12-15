import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { INPUT_MODE } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { DRIVE } from '@views/drive/lib/engine/game/physics/vehicleConfig';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

const UPDATE_INTERVAL = 0.1;
const KPH_PER_METRE_PER_SECOND = 3.6;
const GAUGE_MAX = DRIVE.topSpeedBoost * KPH_PER_METRE_PER_SECOND;

export function bindDriveHud(): void {
  const { ticker, inputs, physicalVehicle } = getGame();
  const hud = requireElement(document, '.drive-hud', HTMLElement);
  const value = requireElement(hud, '.drive-speed', HTMLElement);
  const fill = requireElement(hud, '.drive-fill', HTMLElement);
  let nextUpdate = 0;
  let lastSpeed = 0;
  let hasSteered = false;

  ticker.events.on(
    'tick',
    () => {
      if (ticker.elapsed < nextUpdate) return;
      nextUpdate = ticker.elapsed + UPDATE_INTERVAL;
      if (!inputs.filters.has('wandering')) return;
      if (inputs.mode === INPUT_MODE.touch) {
        if (hasSteered) return;
        if (!inputs.nipple.active) return;
        if (inputs.nipple.progress <= 0) return;
        hasSteered = true;
        hud.classList.add('has-steered');
        return;
      }
      const speed = Math.round(physicalVehicle.xzSpeed * KPH_PER_METRE_PER_SECOND);
      if (speed === lastSpeed) return;
      lastSpeed = speed;
      value.textContent = String(speed);
      fill.style.transform = `scaleX(${Math.min(1, speed / GAUGE_MAX)})`;
    },
    TICK_ORDER.title,
  );
}
