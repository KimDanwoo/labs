import type { TimelineRow } from '@entities/question';
import { cn } from '@shared/lib/cn';

import { TIMELINE_STATUS_LABEL } from '@features/learn-content/config/viz';
import { VIZ_ENTER_CLASS } from '@features/learn-content/config/vizMotion';
import { currentSegment, timelineStatus } from '@features/learn-content/lib/vizFrames';
import { TimelineTrack } from '@features/learn-content/ui/viz/TimelineTrack';

interface TimelineRowViewProps {
  row: TimelineRow;
  at: number;
}

export function TimelineRowView({ row, at }: TimelineRowViewProps) {
  const status = timelineStatus(row.milestones, at);
  const statusLabel = status ? TIMELINE_STATUS_LABEL[status] : null;
  const segment = currentSegment(row.segments, at);

  return (
    <li className="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-center sm:gap-3">
      <span className="flex flex-wrap items-baseline gap-x-2 text-xs font-semibold sm:flex-col sm:gap-x-0">
        {row.name}
        {statusLabel && (
          <span
            key={status}
            className={cn('text-[11px] font-normal whitespace-nowrap', statusLabel.className, VIZ_ENTER_CLASS)}
          >
            {statusLabel.label}
          </span>
        )}
      </span>
      <TimelineTrack row={row} at={at} />
      {segment && (
        <span
          key={segment.label}
          className={cn('truncate text-[11px] text-muted-foreground sm:hidden', VIZ_ENTER_CLASS)}
        >
          지금: {segment.label}
        </span>
      )}
    </li>
  );
}
