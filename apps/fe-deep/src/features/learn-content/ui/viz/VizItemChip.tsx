import type { VizItem } from '@entities/question';
import { cn } from '@shared/lib/cn';

import { VIZ_MARK_CLASS } from '@features/learn-content/config/viz';
import { VIZ_ENTER_CLASS } from '@features/learn-content/config/vizMotion';

interface VizItemChipProps {
  item: VizItem;
  isNew: boolean;
}

export function VizItemChip({ item, isNew }: VizItemChipProps) {
  return (
    <li
      className={cn(
        'rounded-md border px-2 py-1 text-xs leading-snug break-words',
        item.mark ? VIZ_MARK_CLASS[item.mark] : 'border-border bg-card',
        isNew && VIZ_ENTER_CLASS,
      )}
    >
      {item.text}
    </li>
  );
}
