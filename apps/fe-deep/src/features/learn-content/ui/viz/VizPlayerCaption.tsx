import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';

export function VizPlayerCaption() {
  const { caption } = useVizPlayerContext();

  return (
    <figcaption aria-live="polite" className="min-h-14 bg-primary-subtle/60 px-4 py-3 text-sm leading-relaxed">
      {caption}
    </figcaption>
  );
}
