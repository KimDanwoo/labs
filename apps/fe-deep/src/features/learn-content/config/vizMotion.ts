import type { SequenceDirection } from '@entities/question';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const ITEM_DURATION_S = 0.35;
const EXIT_DURATION_S = 0.2;
const FLASH_DURATION_S = 0.5;
const TRAVEL_DURATION_S = 0.4;
const SETTLE_DELAY_S = 0.3;
const SETTLE_DURATION_S = 0.2;
const STRIKE_DURATION_S = 0.35;
const ITEM_ENTER_SCALE = 0.9;
const DOT_FADE: number[] = [1, 1, 0];
const DOT_FADE_TIMES: number[] = [0, 0.75, 1];

export const VIZ_ENTER_CLASS =
  'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300';

export const VIZ_CAPTION_ENTER_CLASS = 'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300';

export const VIZ_ITEM_TRANSITION = { duration: ITEM_DURATION_S, ease: EASE_OUT_EXPO } as const;

export const VIZ_ITEM_ENTER = {
  initial: { opacity: 0, scale: ITEM_ENTER_SCALE },
  animate: { opacity: 1, scale: 1 },
} as const;

export const VIZ_ITEM_EXIT = {
  fade: { opacity: 0, scale: ITEM_ENTER_SCALE, transition: { duration: EXIT_DURATION_S } },
  instant: { opacity: 0, transition: { duration: 0 } },
} as const;

export const VIZ_FLASH_MOTION = {
  initial: { opacity: 1 },
  animate: { opacity: 0 },
  transition: { duration: FLASH_DURATION_S, ease: 'easeOut' },
} as const;

export const MESSAGE_TRAVEL = {
  line: { initial: { scaleX: 0 }, animate: { scaleX: 1 } },
  dot: {
    initial: { opacity: 1 },
    animate: { opacity: DOT_FADE },
    transition: {
      duration: TRAVEL_DURATION_S,
      ease: EASE_OUT_EXPO,
      opacity: { duration: TRAVEL_DURATION_S, times: DOT_FADE_TIMES, ease: 'linear' },
    },
  },
  transition: { duration: TRAVEL_DURATION_S, ease: EASE_OUT_EXPO },
  settle: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { delay: SETTLE_DELAY_S, duration: SETTLE_DURATION_S },
  },
} as const;

export const MESSAGE_DOT_PATH: Record<SequenceDirection, string[]> = {
  right: ['0%', '100%'],
  left: ['100%', '0%'],
};

export const FLOW_STRIKE_MOTION = {
  initial: { scaleX: 0 },
  animate: { scaleX: 1 },
  transition: { duration: STRIKE_DURATION_S, ease: EASE_OUT_EXPO },
} as const;

export const MESSAGE_ENTER_CLASS: Record<SequenceDirection, string> = {
  right: 'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-left-8 motion-safe:duration-500',
  left: 'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-8 motion-safe:duration-500',
};
