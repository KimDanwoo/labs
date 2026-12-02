'use client';

import { streamingMessageIndex } from '@features/havruta/lib/havrutaConversation';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';
import { useStickToBottom } from '@features/havruta/model/hooks/useStickToBottom';
import { HavrutaBubble } from '@features/havruta/ui/HavrutaBubble';
import { HavrutaThinking } from '@features/havruta/ui/HavrutaThinking';

export function HavrutaMessages() {
  const { messages, isStreaming, isWrappingUp, hasSummary } = useHavrutaContext();
  const isChatStreaming = isStreaming && !isWrappingUp;
  const typingIndex = streamingMessageIndex(messages, isChatStreaming);
  const isThinking = isChatStreaming && typingIndex < 0;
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
        <HavrutaBubble key={index} message={message} isTyping={index === typingIndex} />
      ))}
      {isThinking && <HavrutaThinking />}
    </section>
  );
}
