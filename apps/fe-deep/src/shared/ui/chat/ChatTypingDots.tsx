import { CHAT_DOT_DELAY_CLASSES } from '@shared/config/chat';

export function ChatTypingDots() {
  return (
    <span aria-hidden className="inline-flex items-center gap-1 align-middle">
      {CHAT_DOT_DELAY_CLASSES.map((delayClass) => (
        <span
          key={delayClass}
          className={`size-1.5 rounded-full bg-muted-foreground/60 motion-safe:animate-pulse ${delayClass}`}
        />
      ))}
    </span>
  );
}
