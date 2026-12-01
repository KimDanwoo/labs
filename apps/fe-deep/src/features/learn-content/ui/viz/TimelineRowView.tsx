import type { TimelineRow } from '@entities/question';
import { cn } from '@shared/lib/cn';

import { TIMELINE_KIND_CLASS, TIMELINE_STATUS_LABEL } from '@features/learn-content/config/viz';
import { timelineStatus } from '@features/learn-content/lib/vizFrames';

interface TimelineRowViewProps {
  row: TimelineRow;
  at: number;
}

export function TimelineRowView({ row, at }: TimelineRowViewProps) {
  const status = timelineStatus(row.milestones, at);
  const statusLabel = status ? TIMELINE_STATUS_LABEL[status] : null;

  return (
    <li className="grid grid-cols-[7.5rem_1fr] items-center gap-3">
      <span className="flex flex-col text-xs font-semibold">
        {row.name}
        {statusLabel && (
          <span className={cn('text-[11px] font-normal whitespace-nowrap', statusLabel.className)}>
            {statusLabel.label}
          </span>
        )}
      </span>
      <span className="relative block h-8 rounded-md bg-muted/40">
        {row.segments.map((segment) => (
          <span
            key={segment.label}
            title={segment.label}
            style={{ left: `${segment.start}%`, width: `${segment.end - segment.start}%` }}
            className={cn(
              'absolute inset-y-1 flex items-center overflow-hidden rounded border px-1.5 text-[11px] whitespace-nowrap text-ellipsis transition-opacity duration-300',
              TIMELINE_KIND_CLASS[segment.kind],
              segment.start >= at && 'opacity-30',
            )}
          >
            {segment.label}
          </span>
        ))}
        <span
          aria-hidden="true"
          style={{ left: `${at}%` }}
          className="absolute -inset-y-1 w-0.5 bg-foreground transition-[left] duration-500 motion-reduce:transition-none"
        />
      </span>
    </li>
  );
}
