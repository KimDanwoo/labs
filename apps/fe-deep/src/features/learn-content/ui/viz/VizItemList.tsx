import type { VizItem } from '@entities/question';

import { isNewItem } from '@features/learn-content/lib/vizFrames';
import { VizItemChip } from '@features/learn-content/ui/viz/VizItemChip';

interface VizItemListProps {
  title: string;
  items: readonly VizItem[];
  previous: readonly VizItem[] | undefined;
}

export function VizItemList({ title, items, previous }: VizItemListProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-md bg-muted/40 p-2">
      <span className="text-[11px] text-muted-foreground">{title}</span>
      {items.length === 0 ? (
        <span className="rounded-md border border-dashed border-border px-2 py-1 text-xs text-muted-foreground">
          비어 있음
        </span>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <VizItemChip key={item.text} item={item} isNew={isNewItem(item.text, previous)} />
          ))}
        </ul>
      )}
    </div>
  );
}
