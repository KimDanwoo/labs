export interface LightSpot {
  x: number;
  z: number;
  radius: number;
}

interface Quaternion {
  x: number;
  y: number;
  z: number;
  w: number;
}

const byDistance = (a: { distance: number }, b: { distance: number }): number => a.distance - b.distance;

export function nearestLights(
  spots: readonly LightSpot[],
  area: LightSpot,
  limit: number,
): { index: number; weight: number }[] {
  return spots
    .map((spot, index) => ({ index, distance: Math.hypot(spot.x - area.x, spot.z - area.z), reach: spot.radius }))
    .filter(({ distance, reach }) => distance - reach < area.radius)
    .sort(byDistance)
    .slice(0, Math.max(0, limit))
    .map(({ index, distance, reach }) => ({
      index,
      weight: Math.min(1, Math.max(0, (area.radius + reach - distance) / reach)),
    }));
}

export function headingOf({ x, y, z, w }: Quaternion, steer: number): { x: number; z: number } {
  const forwardX = 1 - 2 * (y * y + z * z);
  const forwardZ = 2 * (x * z - w * y);
  const length = Math.hypot(forwardX, forwardZ) || 1;
  const cos = Math.cos(steer);
  const sin = Math.sin(steer);
  return {
    x: (forwardX * cos + forwardZ * sin) / length,
    z: (forwardZ * cos - forwardX * sin) / length,
  };
}
