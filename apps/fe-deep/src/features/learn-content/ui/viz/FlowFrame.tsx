import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';

import type { FlowViz } from '@entities/question';
import { cn } from '@shared/lib/cn';

import { FLOW_NODE_CLASS } from '@features/learn-content/config/vizMotion';
import { flowNodeState } from '@features/learn-content/lib/vizFrames';

interface FlowFrameProps {
  viz: FlowViz;
  index: number;
}

export function FlowFrame({ viz, index }: FlowFrameProps) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5">
      {viz.steps.map((step, stepIndex) => (
        <Fragment key={step.label}>
          {stepIndex > 0 && <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
          <li
            aria-current={stepIndex === index ? 'step' : undefined}
            className={cn(
              'rounded-md border px-2.5 py-1 text-sm transition-colors duration-300',
              FLOW_NODE_CLASS[flowNodeState(stepIndex, index)],
            )}
          >
            {step.label}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
