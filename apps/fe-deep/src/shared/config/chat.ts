export const CHAT_ROLES = ['partner', 'learner'] as const;
export type ChatRole = (typeof CHAT_ROLES)[number];

export const CHAT_BUBBLE_CLASS: Record<ChatRole, string> = {
  partner: 'max-w-[90%] rounded-2xl rounded-tl-sm bg-muted/70 px-4 py-3',
  learner: 'max-w-[85%] rounded-2xl rounded-tr-sm bg-primary-subtle px-4 py-3',
};

export const CHAT_ROW_CLASS: Record<ChatRole, string> = {
  partner: 'justify-start',
  learner: 'justify-end',
};

export const CHAT_ENTER_CLASS =
  'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300';

export const CHAT_DOT_DELAY_CLASSES = [
  '[animation-delay:0ms]',
  '[animation-delay:150ms]',
  '[animation-delay:300ms]',
] as const;

export const CHAT_NEAR_BOTTOM_PX = 48;
