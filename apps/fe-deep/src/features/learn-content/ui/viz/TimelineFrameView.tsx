import type { TimelineViz } from '@entities/question';

import { TimelineRowView } from '@features/learn-content/ui/viz/TimelineRowView';

interface TimelineFrameViewProps {
  viz: TimelineViz;
  index: number;
}

export function TimelineFrameView({ viz, index }: TimelineFrameViewProps) {
  const at = viz.frames[index]?.at ?? 0;

  return (
    <div className="min-w-[32rem] space-y-3">
      <ol className="space-y-2.5">
        {viz.rows.map((row) => (
          <TimelineRowView key={row.name} row={row} at={at} />
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">{viz.note}</p>
    </div>
  );
}
