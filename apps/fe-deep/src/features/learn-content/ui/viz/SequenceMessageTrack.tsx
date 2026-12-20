import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import type { SequenceDirection } from '@entities/question';

import { MESSAGE_DOT_PATH, MESSAGE_TRAVEL } from '@features/learn-content/config/vizMotion';

interface SequenceMessageTrackProps {
  direction: SequenceDirection;
  shouldTravel: boolean;
}

export function SequenceMessageTrack({ direction, shouldTravel }: SequenceMessageTrackProps) {
  const isRightward = direction === 'right';

  return (
    <span className="relative flex items-center text-primary" aria-hidden="true">
      {!isRightward && <ArrowLeft className="-mr-1 h-4 w-4" />}
      <motion.span
        initial={shouldTravel ? MESSAGE_TRAVEL.line.initial : false}
        animate={MESSAGE_TRAVEL.line.animate}
        transition={MESSAGE_TRAVEL.transition}
        style={{ originX: isRightward ? 0 : 1 }}
        className="h-0.5 flex-1 bg-primary"
      />
      {isRightward && <ArrowRight className="-ml-1 h-4 w-4" />}
      {shouldTravel && (
        <motion.span
          initial={{ ...MESSAGE_TRAVEL.dot.initial, left: MESSAGE_DOT_PATH[direction][0] }}
          animate={{ ...MESSAGE_TRAVEL.dot.animate, left: MESSAGE_DOT_PATH[direction] }}
          transition={MESSAGE_TRAVEL.dot.transition}
          style={{ x: '-50%', y: '-50%' }}
          className="absolute top-1/2 size-2.5 rounded-full bg-primary shadow-[0_0_0_3px_var(--color-primary-subtle)]"
        />
      )}
    </span>
  );
}
