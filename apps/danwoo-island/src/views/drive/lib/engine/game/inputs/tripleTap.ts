export interface TapPoint {
  x: number;
  y: number;
  time: number;
}

export const TAP_MAX_DURATION_MS = 250;
export const TAP_MAX_TRAVEL_PX = 16;
export const TAP_CHAIN_MAX_GAP_MS = 400;
export const TAP_CHAIN_MAX_DISTANCE_PX = 48;
export const TRIPLE_TAP_COUNT = 3;

const distanceBetween = (first: TapPoint, second: TapPoint): number =>
  Math.hypot(first.x - second.x, first.y - second.y);

export function isTapGesture(start: TapPoint, end: TapPoint): boolean {
  const isQuick = end.time - start.time <= TAP_MAX_DURATION_MS;
  const isStill = distanceBetween(start, end) <= TAP_MAX_TRAVEL_PX;
  return isQuick && isStill;
}

export function extendTapChain(chain: readonly TapPoint[], tap: TapPoint): readonly TapPoint[] {
  const first = chain[0];
  const last = chain.at(-1);
  if (!first) return [tap];
  if (!last) return [tap];
  const isFollowUp = tap.time - last.time <= TAP_CHAIN_MAX_GAP_MS;
  const isNearby = distanceBetween(first, tap) <= TAP_CHAIN_MAX_DISTANCE_PX;
  const isContinued = isFollowUp && isNearby;
  return isContinued ? [...chain, tap] : [tap];
}

export const isTripleTap = (chain: readonly TapPoint[]): boolean => chain.length >= TRIPLE_TAP_COUNT;
