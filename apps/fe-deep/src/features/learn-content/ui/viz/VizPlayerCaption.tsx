import { cn } from '@shared/lib/cn';

import { VIZ_CAPTION_ENTER_CLASS } from '@features/learn-content/config/vizMotion';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';

export function VizPlayerCaption() {
  const { caption, index, previousIndex } = useVizPlayerContext();
  const hasMoved = previousIndex !== null;

  return (
    <figcaption aria-live="polite" className="min-h-14 bg-primary-subtle/60 px-4 py-3 text-sm leading-relaxed">
      <span key={index} className={cn('block', hasMoved && VIZ_CAPTION_ENTER_CLASS)}>
        {caption}
      </span>
    </figcaption>
  );
}
