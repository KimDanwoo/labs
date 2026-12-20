import { AnimatePresence } from 'framer-motion';

import { changedItemIds, type PlacedVizItem } from '@features/learn-content/lib/vizItems';
import { VizItemChip } from '@features/learn-content/ui/viz/VizItemChip';

interface VizItemListProps {
  title: string;
  items: readonly PlacedVizItem[];
  previous: readonly PlacedVizItem[] | undefined;
  shownIds: ReadonlySet<string>;
}

export function VizItemList({ title, items, previous, shownIds }: VizItemListProps) {
  const changedIds = changedItemIds(items, previous);
  const isEmpty = items.length === 0;

  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-md bg-muted/40 p-2">
      <span className="text-[11px] text-muted-foreground">{title}</span>
      <ul className="relative flex flex-col gap-1">
        <AnimatePresence initial={false} mode="popLayout" custom={shownIds}>
          {items.map((item) => (
            <VizItemChip key={item.id} item={item} isChanged={changedIds.has(item.id)} />
          ))}
        </AnimatePresence>
      </ul>
      {isEmpty && (
        <span className="rounded-md border border-dashed border-border px-2 py-1 text-xs text-muted-foreground">
          비어 있음
        </span>
      )}
    </div>
  );
}
