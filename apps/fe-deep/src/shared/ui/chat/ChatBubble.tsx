import { memo } from 'react';

import { CHAT_BUBBLE_CLASS, CHAT_ENTER_CLASS, CHAT_ROW_CLASS } from '@shared/config/chat';
import type { ChatMessage } from '@shared/lib/chatMessages';
import { cn } from '@shared/lib/cn';
import { ChatBubbleText } from '@shared/ui/chat/ChatBubbleText';
import { ChatTypingDots } from '@shared/ui/chat/ChatTypingDots';

interface ChatBubbleProps {
  message: ChatMessage;
  label: string;
  isTyping: boolean;
}

export const ChatBubble = memo(function ChatBubble({ message, label, isTyping }: ChatBubbleProps) {
  return (
    <div className={cn('flex', CHAT_ROW_CLASS[message.role], CHAT_ENTER_CLASS)}>
      <div className={CHAT_BUBBLE_CLASS[message.role]}>
        <p className="mb-1 text-[11px] font-semibold text-muted-foreground">{label}</p>
        <ChatBubbleText message={message} />
        {isTyping && <ChatTypingDots />}
      </div>
    </div>
  );
});
