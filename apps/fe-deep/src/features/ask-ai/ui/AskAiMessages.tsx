'use client';

import { isPartnerTurnOpen, streamingMessageIndex } from '@shared/lib/chatMessages';
import { useStickToBottom } from '@shared/lib/useStickToBottom';
import { ChatBubble, ChatThinking } from '@shared/ui/chat';

import { ASK_AI_ROLE_LABEL } from '@features/ask-ai/config/askAi';
import { useAskAiContext } from '@features/ask-ai/model/hooks/useAskAiContext';

export function AskAiMessages() {
  const { messages, isStreaming } = useAskAiContext();
  const typingIndex = streamingMessageIndex(messages, isStreaming);
  const isThinking = isStreaming && !isPartnerTurnOpen(messages);
  const { containerRef, handleScroll } = useStickToBottom<HTMLElement>(
    `${messages.length}:${messages.at(-1)?.text.length ?? 0}:${isThinking}`,
  );

  return (
    <section
      ref={containerRef}
      onScroll={handleScroll}
      tabIndex={0}
      aria-label="AI 질문 대화"
      className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {messages.map((message, index) => (
        <ChatBubble
          key={index}
          message={message}
          label={ASK_AI_ROLE_LABEL[message.role]}
          isTyping={index === typingIndex}
        />
      ))}
      {isThinking && <ChatThinking label={ASK_AI_ROLE_LABEL.partner} />}
    </section>
  );
}
