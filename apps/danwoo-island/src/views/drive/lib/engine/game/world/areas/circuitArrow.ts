interface ScreenPoint {
  x: number;
  y: number;
}

export interface Viewport {
  readonly width: number;
  readonly height: number;
}

const BEHIND_PUSH = 10;

export function ndcToScreen(
  ndc: Readonly<ScreenPoint>,
  isBehind: boolean,
  { width, height }: Viewport,
  out: ScreenPoint = { x: 0, y: 0 },
): ScreenPoint {
  const flip = isBehind ? -BEHIND_PUSH : 1;
  out.x = (ndc.x * flip * 0.5 + 0.5) * width;
  out.y = (0.5 - ndc.y * flip * 0.5) * height;
  return out;
}

export function arrowAngle(
  from: Readonly<ScreenPoint>,
  target: Readonly<ScreenPoint>,
  viewport: Viewport,
  margin: number,
): number | null {
  const isOnScreen =
    target.x >= margin &&
    target.x <= viewport.width - margin &&
    target.y >= margin &&
    target.y <= viewport.height - margin;
  if (isOnScreen) return null;
  return Math.atan2(target.y - from.y, target.x - from.x);
}
