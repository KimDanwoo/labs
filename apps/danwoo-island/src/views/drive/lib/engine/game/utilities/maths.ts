interface Point2 {
  x: number;
  y: number;
}

interface Circle {
  center: Point2;
  radius: number;
}

type Range = readonly [number, number];

export const TAU = 2 * Math.PI;

export function clamp(input: number, min: number, max: number): number {
  return Math.max(min, Math.min(input, max));
}

export function remap(input: number, [inLow, inHigh]: Range, [outLow, outHigh]: Range): number {
  return ((input - inLow) * (outHigh - outLow)) / (inHigh - inLow) + outLow;
}

export function remapClamp(input: number, from: Range, to: Range): number {
  return clamp(remap(input, from, to), Math.min(...to), Math.max(...to));
}

export function lerp(start: number, end: number, ratio: number): number {
  return (1 - ratio) * start + ratio * end;
}

export function smoothstep(value: number, min: number, max: number): number {
  const x = clamp((value - min) / (max - min), 0, 1);
  return x * x * (3 - 2 * x);
}

export function safeMod(value: number, modulo: number): number {
  return ((value % modulo) + modulo) % modulo;
}

export function smallestAngle(current: number, target: number): number {
  return safeMod(target - current + Math.PI, TAU) - Math.PI;
}

function dist(a: Point2, b: Point2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function segmentTouchesCircle(start: Point2, end: Point2, { center, radius }: Circle): boolean {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const along = clamp(((center.x - start.x) * dx + (center.y - start.y) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(start.x + along * dx - center.x, start.y + along * dy - center.y) <= radius;
}

function crossesLeftOf(point: Point2, current: Point2, next: Point2): boolean {
  const crossesY = current.y > point.y !== next.y > point.y;
  const crossX = ((next.x - current.x) * (point.y - current.y)) / (next.y - current.y) + current.x;
  return crossesY && point.x < crossX;
}

export function circleIntersectsPolygon(circle: Circle, polygon: readonly Point2[]): boolean {
  let isInside = false;
  for (let index = 0; index < polygon.length; index += 1) {
    const current = polygon[index];
    const next = polygon[(index + 1) % polygon.length];
    if (!current) continue;
    if (!next) continue;
    if (dist(current, circle.center) <= circle.radius) return true;
    if (segmentTouchesCircle(current, next, circle)) return true;
    if (crossesLeftOf(circle.center, current, next)) isInside = !isInside;
  }
  return isInside;
}
