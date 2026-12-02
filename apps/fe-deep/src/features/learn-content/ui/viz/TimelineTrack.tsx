import type { TimelineRow } from '@entities/question';
import { cn } from '@shared/lib/cn';

import { TIMELINE_KIND_CLASS, TIMELINE_MILESTONE_MARK } from '@features/learn-content/config/viz';
import { timelineMilestoneMarks } from '@features/learn-content/lib/vizFrames';

interface TimelineTrackProps {
  row: TimelineRow;
  at: number;
}

export function TimelineTrack({ row, at }: TimelineTrackProps) {
  return (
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
          <span className="truncate">{segment.label}</span>
        </span>
      ))}
      {timelineMilestoneMarks(row.milestones).map(({ kind, at: markAt }) => (
        <span
          key={kind}
          aria-hidden="true"
          title={TIMELINE_MILESTONE_MARK[kind].label}
          style={{ left: `${markAt}%` }}
          className={cn('absolute -inset-y-0.5 border-l-2 border-dashed', TIMELINE_MILESTONE_MARK[kind].className)}
        />
      ))}
      <span
        aria-hidden="true"
        style={{ left: `${at}%` }}
        className="absolute -inset-y-1 -ml-px w-0.5 rounded-full bg-foreground shadow-[0_0_0_2px_var(--color-background)] transition-[left] duration-500 ease-out motion-reduce:transition-none sm:-inset-y-[7px]"
      />
    </span>
  );
}
