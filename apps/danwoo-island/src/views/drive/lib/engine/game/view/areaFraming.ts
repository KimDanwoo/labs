import { clamp, smoothstep } from '@views/drive/lib/engine/game/utilities/maths';
import { FRAMING, SCREEN_RIGHT, SCREEN_UP } from '@views/drive/lib/engine/game/view/viewConfig';

export interface FramedArea {
  x: number;
  z: number;
  radius: number;
}

export interface AreaFrame {
  x: number;
  z: number;
  amount: number;
}

interface Spot {
  x: number;
  z: number;
}

interface FrameOptions {
  calm?: number;
  sideShare?: number;
}

function frameToward(car: Spot, area: FramedArea, { calm = 1, sideShare = 1 }: FrameOptions): AreaFrame {
  const dx = area.x - car.x;
  const dz = area.z - car.z;
  const distance = Math.hypot(dx, dz);
  const amount = calm * (1 - smoothstep(distance, area.radius * FRAMING.settledRatio, area.radius));
  const reach = clamp(distance * FRAMING.pull, 0, FRAMING.maxPull) * amount;
  const scale = distance > 0 ? reach / distance : 0;
  const rise = FRAMING.rise * amount;
  const pullX = dx * scale;
  const pullZ = dz * scale;
  const sideTrim = (pullX * SCREEN_RIGHT[0] + pullZ * SCREEN_RIGHT[1]) * (sideShare - 1);
  return {
    x: pullX + SCREEN_RIGHT[0] * sideTrim + SCREEN_UP[0] * rise,
    z: pullZ + SCREEN_RIGHT[1] * sideTrim + SCREEN_UP[1] * rise,
    amount,
  };
}

export function calmAt(speed: number): number {
  return 1 - smoothstep(speed, FRAMING.calmSpeed.min, FRAMING.calmSpeed.max);
}

export function portraitSideShare(aspect: number): number {
  return Math.min(1, aspect) ** FRAMING.portraitSideFalloff;
}

export function frameAreas(car: Spot, areas: readonly FramedArea[], options: FrameOptions = {}): AreaFrame {
  let best: AreaFrame = { x: 0, z: 0, amount: 0 };
  for (const area of areas) {
    const frame = frameToward(car, area, options);
    if (frame.amount > best.amount) best = frame;
  }
  return best;
}
