import type { FlowViz } from '@entities/question';

import { flowNodeState } from '@features/learn-content/lib/vizFrames';
import { FlowStepNode } from '@features/learn-content/ui/viz/FlowStepNode';

interface FlowFrameProps {
  viz: FlowViz;
  index: number;
}

export function FlowFrame({ viz, index }: FlowFrameProps) {
  return (
    <ol className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center">
      {viz.steps.map((step, stepIndex) => (
        <FlowStepNode
          key={step.label}
          label={step.label}
          order={stepIndex + 1}
          state={flowNodeState(step, stepIndex, index)}
        />
      ))}
    </ol>
  );
}
