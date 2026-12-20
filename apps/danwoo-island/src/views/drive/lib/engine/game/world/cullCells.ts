export const CULL_CELL_SIZE = 32;

type GroundPoint = readonly [x: number, z: number];

export function cullCell([x, z]: GroundPoint): string {
  return `${Math.floor(x / CULL_CELL_SIZE)}:${Math.floor(z / CULL_CELL_SIZE)}`;
}

export function groupByCell<Item>(items: readonly Item[], at: (item: Item) => GroundPoint): Item[][] {
  const cells = new Map<string, Item[]>();
  for (const item of items) {
    const cell = cullCell(at(item));
    const members = cells.get(cell);
    if (members) members.push(item);
    else cells.set(cell, [item]);
  }
  return [...cells.values()];
}
