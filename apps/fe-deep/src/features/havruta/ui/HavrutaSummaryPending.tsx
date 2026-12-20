import { CHAT_ENTER_CLASS } from '@shared/config/chat';
import { cn } from '@shared/lib/cn';
import { ChatTypingDots } from '@shared/ui/chat';

export function HavrutaSummaryPending() {
  return (
    <div className={cn('shrink-0 rounded-xl border border-dashed border-border/70 px-4 py-3', CHAT_ENTER_CLASS)}>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        짝이 대화를 돌아보며 정리하고 있어요
        <ChatTypingDots />
      </p>
    </div>
  );
}
