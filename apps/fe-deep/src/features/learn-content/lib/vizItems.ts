import type { BoardViz, VizItem } from '@entities/question';

import { VIZ_ITEM_EXIT } from '@features/learn-content/config/vizMotion';

export interface PlacedVizItem extends VizItem {
  id: string;
}

export type PlacedColumns = Record<string, PlacedVizItem[]>;

function leavingIds(previous: PlacedColumns, columns: Record<string, VizItem[]>): Map<string, string[]> {
  const leaving = new Map<string, string[]>();
  for (const [columnId, items] of Object.entries(previous)) {
    const staying = new Set((columns[columnId] ?? []).map((item) => item.text));
    for (const item of items.filter(({ text }) => !staying.has(text))) {
      leaving.set(item.text, [...(leaving.get(item.text) ?? []), item.id]);
    }
  }
  return leaving;
}

function placeFrame(previous: PlacedColumns, columns: Record<string, VizItem[]>, frameIndex: number): PlacedColumns {
  const leaving = leavingIds(previous, columns);
  const placeColumn = (columnId: string, items: VizItem[]): PlacedVizItem[] => {
    const kept = new Map((previous[columnId] ?? []).map((item) => [item.text, item.id]));
    return items.map((item) => ({
      ...item,
      id: kept.get(item.text) ?? leaving.get(item.text)?.shift() ?? `${columnId}:${item.text}:${frameIndex}`,
    }));
  };
  return Object.fromEntries(
    Object.entries(columns).map(([columnId, items]) => [columnId, placeColumn(columnId, items)]),
  );
}

export function placeBoardItems(viz: BoardViz): PlacedColumns[] {
  return viz.frames.reduce<PlacedColumns[]>(
    (placed, frame, frameIndex) => [...placed, placeFrame(placed.at(-1) ?? {}, frame.columns, frameIndex)],
    [],
  );
}

export function placeTexts(texts: readonly string[], scope: string): PlacedVizItem[] {
  return texts.map((text) => ({ text, mark: null, id: `${scope}:${text}` }));
}

export function placeFactSides(facts: readonly (readonly string[])[]): PlacedVizItem[][] {
  return facts.map((texts, side) => placeTexts(texts, `side-${side}`));
}

export function placedIds(groups: readonly (readonly PlacedVizItem[])[]): ReadonlySet<string> {
  return new Set(groups.flatMap((items) => items.map(({ id }) => id)));
}

export function vizItemExit(itemId: string, shouldReduceMotion: boolean) {
  return (shownIds: ReadonlySet<string>) => {
    const isStillShown = shownIds.has(itemId);
    const isInstant = isStillShown || shouldReduceMotion;
    return isInstant ? VIZ_ITEM_EXIT.instant : VIZ_ITEM_EXIT.fade;
  };
}

export function changedItemIds(
  items: readonly PlacedVizItem[],
  previous: readonly PlacedVizItem[] | undefined,
): ReadonlySet<string> {
  if (!previous) return new Set();
  const previousMarks = new Map(previous.map((item) => [item.id, item.mark]));
  const isChanged = (item: PlacedVizItem) => {
    const isArrived = !previousMarks.has(item.id);
    const isNewlyMarked = item.mark !== null && previousMarks.get(item.id) !== item.mark;
    return isArrived || isNewlyMarked;
  };
  return new Set(items.filter(isChanged).map((item) => item.id));
}
