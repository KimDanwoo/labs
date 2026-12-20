import { motion } from 'framer-motion';

import { VIZ_FLASH_MOTION } from '@features/learn-content/config/vizMotion';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';

export function VizFlash() {
  const { index, previousIndex, shouldReduceMotion } = useVizPlayerContext();
  const isQuiet = previousIndex === null || shouldReduceMotion;
  if (isQuiet) return null;

  return (
    <motion.span
      key={index}
      aria-hidden="true"
      {...VIZ_FLASH_MOTION}
      className="pointer-events-none absolute -inset-px rounded-[inherit] ring-2 ring-primary/70"
    />
  );
}
