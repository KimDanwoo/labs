import { cn } from '@shared/lib/cn';

import { TIMELINE_MILESTONE_MARK } from '@features/learn-content/config/viz';

export function TimelineLegend() {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-3 w-0.5 rounded-full bg-foreground" />
        지금
      </li>
      {Object.values(TIMELINE_MILESTONE_MARK).map((mark) => (
        <li key={mark.label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={cn('h-3 border-l-2 border-dashed', mark.className)} />
          {mark.label}
        </li>
      ))}
    </ul>
  );
}
