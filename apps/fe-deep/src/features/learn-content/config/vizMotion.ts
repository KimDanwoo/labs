import type { SequenceMessage } from '@entities/question';

export const VIZ_ENTER_CLASS =
  'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300';

export const MESSAGE_ENTER_CLASS: Record<SequenceMessage['direction'], string> = {
  right: 'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-left-8 motion-safe:duration-500',
  left: 'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-8 motion-safe:duration-500',
};

export const FLOW_NODE_CLASS = {
  done: 'border-primary/50 bg-primary-subtle/60 text-muted-foreground',
  active: 'border-primary bg-primary text-primary-foreground',
  todo: 'border-dashed border-border text-muted-foreground',
} as const;
