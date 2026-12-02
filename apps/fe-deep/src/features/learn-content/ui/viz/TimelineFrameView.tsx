import type { TimelineViz } from '@entities/question';

import { TimelineLegend } from '@features/learn-content/ui/viz/TimelineLegend';
import { TimelineRowView } from '@features/learn-content/ui/viz/TimelineRowView';

interface TimelineFrameViewProps {
  viz: TimelineViz;
  index: number;
}

export function TimelineFrameView({ viz, index }: TimelineFrameViewProps) {
  const at = viz.frames[index]?.at ?? 0;
  const hasMilestones = viz.rows.some((row) => row.milestones !== null);

  return (
    <div className="space-y-3 sm:min-w-[32rem]">
      <ol className="space-y-3 sm:space-y-2.5">
        {viz.rows.map((row) => (
          <TimelineRowView key={row.name} row={row} at={at} />
        ))}
      </ol>
      {hasMilestones && <TimelineLegend />}
      <p className="text-xs text-muted-foreground">{viz.note}</p>
    </div>
  );
}
