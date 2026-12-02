import { ChevronRight } from 'lucide-react';

import { cn } from '@shared/lib/cn';

import { FLOW_NODE_CLASS, FLOW_SKIP_BADGE } from '@features/learn-content/config/viz';
import type { FlowNodeState } from '@features/learn-content/lib/vizFrames';
import { FlowSkipMark } from '@features/learn-content/ui/viz/FlowSkipMark';
import { VizFlash } from '@features/learn-content/ui/viz/VizFlash';

interface FlowStepNodeProps {
  label: string;
  order: number;
  state: FlowNodeState;
}

export function FlowStepNode({ label, order, state }: FlowStepNodeProps) {
  const isCurrent = state === 'active' || state === 'skipping';
  const isFollowing = order > 1;
  const skipBadge = FLOW_SKIP_BADGE[state];

  return (
    <li aria-current={isCurrent ? 'step' : undefined} className="flex items-center gap-1.5">
      {isFollowing && (
        <span aria-hidden="true" className="hidden text-muted-foreground sm:inline-flex">
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
      <span
        aria-hidden="true"
        className="grid size-5 shrink-0 place-items-center rounded-full bg-muted text-[11px] tabular-nums text-muted-foreground sm:hidden"
      >
        {order}
      </span>
      <span
        className={cn(
          'relative inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm transition-[color,background-color,border-color,opacity] duration-300 motion-reduce:transition-none',
          FLOW_NODE_CLASS[state],
        )}
      >
        <span className="relative">
          {label}
          <FlowSkipMark state={state} />
        </span>
        {skipBadge && <span className={cn('rounded px-1 text-[10px] font-semibold', skipBadge)}>건너뜀</span>}
        {isCurrent && <VizFlash />}
      </span>
    </li>
  );
}
