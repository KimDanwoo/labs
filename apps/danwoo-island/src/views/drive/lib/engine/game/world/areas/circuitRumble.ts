import { lastConnected } from '@views/drive/lib/engine/game/inputs/gamepadMapping';

export const RUMBLE = {
  start: { duration: 220, strength: 0.7 },
  checkpoint: { duration: 90, strength: 0.4 },
  finish: { duration: 500, strength: 1 },
} as const;

export function rumble({ duration, strength }: { duration: number; strength: number }): void {
  const actuator = typeof navigator.getGamepads === 'function' ? lastConnected()?.vibrationActuator : null;
  if (typeof actuator?.playEffect !== 'function') return;
  actuator
    .playEffect('dual-rumble', { duration, strongMagnitude: strength, weakMagnitude: strength })
    .catch(() => undefined);
}
