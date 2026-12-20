import { TRACK } from '@views/drive/lib/engine/game/world/layout/islandLayout';
import type { ScatterPlacement } from '@views/drive/lib/engine/game/world/layout/islandScatter';
import { trackSamples } from '@views/drive/lib/engine/game/world/layout/trackPath';

export const PAVING_REACH = 4;
const VERGE_GAP = 0.4;
const SAMPLE_SPACING = 0.5;

let samples: ReturnType<typeof trackSamples> | null = null;

export function trackEdgeDistance(x: number, z: number): number {
  samples ??= trackSamples(SAMPLE_SPACING);
  const toCenterline = samples.reduce(
    (nearest, { point }) => Math.min(nearest, Math.hypot(point[0] - x, point[1] - z)),
    Infinity,
  );
  return toCenterline - TRACK.width / 2;
}

export function offPaving(placements: readonly ScatterPlacement[]): ScatterPlacement[] {
  return placements.filter(([x, z]) => trackEdgeDistance(x, z) >= PAVING_REACH + VERGE_GAP);
}
