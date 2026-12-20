export interface ScreenRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

interface Chip {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

const CHIP_GAP = 8;
const HALF = 0.5;

export function isOnScreen({ left, right, top, bottom }: ScreenRect, width: number, height: number): boolean {
  const isAcross = left >= 0 && right <= width;
  const isAlong = top >= 0 && bottom <= height;
  return isAcross && isAlong;
}

function overlaps({ x, y, radius }: Chip, rect: ScreenRect): boolean {
  const isAcross = x + radius > rect.left && x - radius < rect.right;
  const isAlong = y + radius > rect.top && y - radius < rect.bottom;
  return isAcross && isAlong;
}

function sidestep(chip: Chip, rect: ScreenRect, width: number): number {
  const right = rect.right + chip.radius + CHIP_GAP;
  const left = rect.left - chip.radius - CHIP_GAP;
  const canGoRight = right + chip.radius <= width;
  const canGoLeft = left - chip.radius >= 0;
  const isNearerRight = chip.x >= (rect.left + rect.right) * HALF;
  const shouldGoRight = isNearerRight ? canGoRight || !canGoLeft : canGoRight && !canGoLeft;
  return shouldGoRight ? right : left;
}

export function chipBeside(chip: Chip, rects: readonly ScreenRect[], width: number): number {
  return rects.reduce((x, rect) => {
    const moved = { ...chip, x };
    return overlaps(moved, rect) ? sidestep(moved, rect, width) : x;
  }, chip.x);
}
