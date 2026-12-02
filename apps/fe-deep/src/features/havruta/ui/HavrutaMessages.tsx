'use client';

import { isPartnerTurnOpen, streamingMessageIndex } from '@shared/lib/chatMessages';
import { useStickToBottom } from '@shared/lib/useStickToBottom';
import { ChatBubble, ChatThinking } from '@shared/ui/chat';

import { HAVRUTA_ROLE_LABEL } from '@features/havruta/config/havruta';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function HavrutaMessages() {
  const { messages, isStreaming, isWrappingUp, hasSummary } = useHavrutaContext();
  const isChatStreaming = isStreaming && !isWrappingUp;
  const typingIndex = streamingMessageIndex(messages, isChatStreaming);
  const isThinking = isChatStreaming && !isPartnerTurnOpen(messages);
  const { containerRef, handleScroll } = useStickToBottom<HTMLElement>(
    `${messages.length}:${messages.at(-1)?.text.length ?? 0}:${isThinking}`,
  );

  if (hasSummary) return null;

  return (
    <section
      ref={containerRef}
      onScroll={handleScroll}
      tabIndex={0}
      aria-label="하브루타 대화"
      className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {messages.map((message, index) => (
        <ChatBubble
          key={index}
          message={message}
          label={HAVRUTA_ROLE_LABEL[message.role]}
          isTyping={index === typingIndex}
        />
      ))}
      {isThinking && <ChatThinking label={HAVRUTA_ROLE_LABEL.partner} />}
    </section>
  );
}
