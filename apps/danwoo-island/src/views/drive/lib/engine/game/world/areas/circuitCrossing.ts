interface Point {
  readonly x: number;
  readonly y: number;
}

const COARSE_STEPS = 8;
const REFINE_STEPS = 12;

export function distanceToSegment(x: number, y: number, a: Point, b: Point): number {
  const spanX = b.x - a.x;
  const spanY = b.y - a.y;
  const lengthSquared = spanX * spanX + spanY * spanY;
  const along = lengthSquared > 0 ? ((x - a.x) * spanX + (y - a.y) * spanY) / lengthSquared : 0;
  const ratio = Math.min(1, Math.max(0, along));
  return Math.hypot(x - (a.x + spanX * ratio), y - (a.y + spanY * ratio));
}

interface Sweep {
  readonly from: Point;
  readonly to: Point;
  readonly radius: number;
}

export function touchRatio({ from, to, radius }: Sweep, a: Point, b: Point): number | null {
  const isTouching = (ratio: number): boolean =>
    distanceToSegment(from.x + (to.x - from.x) * ratio, from.y + (to.y - from.y) * ratio, a, b) <= radius;
  if (isTouching(0)) return 0;
  let step = 1;
  for (; step <= COARSE_STEPS; step += 1) {
    if (isTouching(step / COARSE_STEPS)) break;
  }
  if (step > COARSE_STEPS) return null;
  let outside = (step - 1) / COARSE_STEPS;
  let inside = step / COARSE_STEPS;
  for (let pass = 0; pass < REFINE_STEPS; pass += 1) {
    const middle = (outside + inside) / 2;
    if (isTouching(middle)) inside = middle;
    else outside = middle;
  }
  return inside;
}
