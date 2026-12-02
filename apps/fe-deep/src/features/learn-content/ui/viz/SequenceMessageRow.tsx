import { motion } from 'framer-motion';

import type { SequenceMessage } from '@entities/question';

import { MESSAGE_TRAVEL } from '@features/learn-content/config/vizMotion';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';
import { SequenceMessageTrack } from '@features/learn-content/ui/viz/SequenceMessageTrack';
import { VizFlash } from '@features/learn-content/ui/viz/VizFlash';

interface SequenceMessageRowProps {
  message: SequenceMessage;
  isEntering: boolean;
}

export function SequenceMessageRow({ message, isEntering }: SequenceMessageRowProps) {
  const { shouldReduceMotion } = useVizPlayerContext();
  const shouldTravel = isEntering && !shouldReduceMotion;

  return (
    <li className="relative col-span-2 flex flex-col gap-0.5 rounded-md px-2 sm:col-span-1 sm:col-start-2">
      <motion.span
        initial={shouldTravel ? MESSAGE_TRAVEL.settle.initial : false}
        animate={MESSAGE_TRAVEL.settle.animate}
        transition={MESSAGE_TRAVEL.settle.transition}
        className="flex flex-col gap-0.5 text-center"
      >
        <span className="font-mono text-xs font-semibold">{message.label}</span>
        <span className="text-[11px] leading-snug text-muted-foreground">{message.detail}</span>
      </motion.span>
      <SequenceMessageTrack direction={message.direction} shouldTravel={shouldTravel} />
      {isEntering && <VizFlash />}
    </li>
  );
}
