import type { SequencePair } from '@entities/question';

import { placedIds, placeFactSides } from '@features/learn-content/lib/vizItems';
import { VizItemList } from '@features/learn-content/ui/viz/VizItemList';

interface SequenceFactsProps {
  labels: SequencePair<string>;
  facts: SequencePair<string[]>;
  previous: SequencePair<string[]> | undefined;
}

export function SequenceFacts({ labels, facts, previous }: SequenceFactsProps) {
  const sides = placeFactSides(facts);
  const previousSides = previous && placeFactSides(previous);
  const shownIds = placedIds(sides);

  return (
    <div className="grid grid-cols-2 gap-2">
      {sides.map((items, side) => (
        <VizItemList
          key={labels[side]}
          title={labels[side] ?? ''}
          items={items}
          previous={previousSides?.[side]}
          shownIds={shownIds}
        />
      ))}
    </div>
  );
}
