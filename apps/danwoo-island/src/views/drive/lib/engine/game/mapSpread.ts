export interface ScreenBox {
  x: number;
  y: number;
  readonly left: number;
  readonly right: number;
  readonly height: number;
  readonly isFixed?: boolean;
}

const SPREAD_PASSES = 12;
const HALF = 0.5;
const WHOLE = 1;
const NONE = 0;

function overlap(a: ScreenBox, b: ScreenBox): { x: number; y: number } {
  const x = Math.min(a.x + a.right, b.x + b.right) - Math.max(a.x - a.left, b.x - b.left);
  const y = Math.min(a.y, b.y) - Math.max(a.y - a.height, b.y - b.height);
  return { x, y };
}

function shares(a: ScreenBox, b: ScreenBox): [number, number] {
  if (a.isFixed) return [NONE, WHOLE];
  if (b.isFixed) return [WHOLE, NONE];
  return [HALF, HALF];
}

function separate(a: ScreenBox, b: ScreenBox): void {
  const isBothFixed = Boolean(a.isFixed) && Boolean(b.isFixed);
  if (isBothFixed) return;
  const amount = overlap(a, b);
  const isOverlapping = amount.x > 0 && amount.y > 0;
  if (!isOverlapping) return;
  const isVertical = amount.y <= amount.x;
  const axis = isVertical ? 'y' : 'x';
  const direction = b[axis] >= a[axis] ? 1 : -1;
  const [aShare, bShare] = shares(a, b);
  a[axis] -= amount[axis] * aShare * direction;
  b[axis] += amount[axis] * bShare * direction;
}

export function spreadBoxes(boxes: readonly ScreenBox[]): void {
  for (let pass = 0; pass < SPREAD_PASSES; pass += 1) {
    for (const [index, box] of boxes.entries()) {
      for (const other of boxes.slice(index + 1)) separate(box, other);
    }
  }
}
