import { motion } from 'framer-motion';

import { cn } from '@shared/lib/cn';

import { VIZ_MARK_CLASS } from '@features/learn-content/config/viz';
import { VIZ_ITEM_ENTER, VIZ_ITEM_TRANSITION } from '@features/learn-content/config/vizMotion';
import { type PlacedVizItem, vizItemExit } from '@features/learn-content/lib/vizItems';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';
import { VizFlash } from '@features/learn-content/ui/viz/VizFlash';

interface VizItemChipProps {
  item: PlacedVizItem;
  isChanged: boolean;
}

export function VizItemChip({ item, isChanged }: VizItemChipProps) {
  const { shouldReduceMotion } = useVizPlayerContext();

  return (
    <motion.li
      layout={!shouldReduceMotion}
      layoutId={item.id}
      initial={shouldReduceMotion ? false : VIZ_ITEM_ENTER.initial}
      animate={VIZ_ITEM_ENTER.animate}
      exit="exit"
      variants={{ exit: vizItemExit(item.id, shouldReduceMotion) }}
      transition={VIZ_ITEM_TRANSITION}
      className={cn(
        'relative rounded-md border px-2 py-1 text-xs leading-snug break-words transition-colors duration-300',
        item.mark ? VIZ_MARK_CLASS[item.mark] : 'border-border bg-card',
      )}
    >
      {item.text}
      {isChanged && <VizFlash />}
    </motion.li>
  );
}
