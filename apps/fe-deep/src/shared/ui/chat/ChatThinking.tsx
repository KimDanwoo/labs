import { CHAT_BUBBLE_CLASS, CHAT_ENTER_CLASS } from '@shared/config/chat';
import { cn } from '@shared/lib/cn';
import { ChatTypingDots } from '@shared/ui/chat/ChatTypingDots';

interface ChatThinkingProps {
  label: string;
}

export function ChatThinking({ label }: ChatThinkingProps) {
  return (
    <div className={cn('flex justify-start', CHAT_ENTER_CLASS)}>
      <div className={CHAT_BUBBLE_CLASS.partner}>
        <p className="mb-1 text-[11px] font-semibold text-muted-foreground">{label}</p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          생각하는 중
          <ChatTypingDots />
        </p>
      </div>
    </div>
  );
}
