import { motion } from 'framer-motion';

import { cn } from '@shared/lib/cn';

import { FLOW_SKIP_LINE_CLASS } from '@features/learn-content/config/viz';
import { FLOW_STRIKE_MOTION } from '@features/learn-content/config/vizMotion';
import type { FlowNodeState } from '@features/learn-content/lib/vizFrames';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';

interface FlowSkipMarkProps {
  state: FlowNodeState;
}

export function FlowSkipMark({ state }: FlowSkipMarkProps) {
  const { shouldReduceMotion } = useVizPlayerContext();
  const lineClass = FLOW_SKIP_LINE_CLASS[state];
  if (!lineClass) return null;

  return (
    <motion.span
      aria-hidden="true"
      {...FLOW_STRIKE_MOTION}
      initial={shouldReduceMotion ? false : FLOW_STRIKE_MOTION.initial}
      style={{ originX: 0 }}
      className={cn('pointer-events-none absolute inset-x-0 top-1/2 h-0.5 rounded-full', lineClass)}
    />
  );
}
