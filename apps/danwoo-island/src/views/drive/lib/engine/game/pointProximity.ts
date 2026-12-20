export type PointState = 'hidden' | 'open' | 'concealed';

interface PlanePosition<P> {
  distanceTo(other: P): number;
}

interface ProximityPoint<P> {
  readonly position: PlanePosition<P>;
  readonly state: PointState;
  readonly reach?: number;
}

export const NEAR_DISTANCE = 2.5;
export const APPROACH_DISTANCE = 6;
const RETEST_DISTANCE = 0.2;

interface Approach<T> {
  readonly item: T;
  readonly isInRange: boolean;
}

export function needsRetest(traveled: number, isRequested: boolean): boolean {
  const isSettled = traveled <= RETEST_DISTANCE && !isRequested;
  return !isSettled;
}

export function nearestVisiblePoint<P, T extends ProximityPoint<P>>(
  items: readonly T[],
  player: P,
): Approach<T> | null {
  let nearest: T | null = null;
  let nearestDistance = APPROACH_DISTANCE;
  for (const item of items) {
    if (item.state === 'hidden') continue;
    const distance = item.position.distanceTo(player);
    if (distance >= nearestDistance) continue;
    nearest = item;
    nearestDistance = distance;
  }
  return nearest ? { item: nearest, isInRange: nearestDistance < (nearest.reach ?? NEAR_DISTANCE) } : null;
}

export const CROWD_RADIUS = 8;

export function crowdedPoints<P, T extends ProximityPoint<P> & { readonly position: P }>(
  items: readonly T[],
  player: P,
): Set<T> {
  const shown = items.filter(({ state }) => state !== 'hidden');
  const reach = new Map(shown.map((item) => [item, item.position.distanceTo(player)]));
  const isShadowedBy = (item: T, other: T): boolean => {
    const isCloser = (reach.get(other) ?? 0) < (reach.get(item) ?? 0);
    return isCloser && item.position.distanceTo(other.position) < CROWD_RADIUS;
  };
  return new Set(shown.filter((item) => shown.some((other) => isShadowedBy(item, other))));
}
