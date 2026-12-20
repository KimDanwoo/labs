'use client';

import { ChatComposer, ChatComposerInput, ChatSendButton } from '@shared/ui/chat';

import { ASK_AI_COMPOSER_ID, ASK_AI_COMPOSER_ROWS, ASK_AI_MESSAGE_MAX_LENGTH } from '@features/ask-ai/config/askAi';
import { useAskAiComposer } from '@features/ask-ai/model/hooks/useAskAiComposer';
import { useAskAiContext } from '@features/ask-ai/model/hooks/useAskAiContext';

export function AskAiComposer() {
  const { isStreaming, stop } = useAskAiContext();
  const { draft, setDraft, inputRef, canSend, isFull, handleSubmit, handleKeyDown } = useAskAiComposer();
  const hint = isFull ? '대화가 길어졌어요. 질문을 마치고 다시 열어 주세요.' : 'Enter 보내기 · Shift+Enter 줄바꿈';

  return (
    <ChatComposer onSubmit={handleSubmit}>
      <label htmlFor={ASK_AI_COMPOSER_ID} className="sr-only">
        AI에게 질문하기
      </label>
      <ChatComposerInput
        id={ASK_AI_COMPOSER_ID}
        ref={inputRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={ASK_AI_COMPOSER_ROWS}
        maxLength={ASK_AI_MESSAGE_MAX_LENGTH}
        placeholder="궁금한 걸 적어 보세요."
      />
      <div className="flex items-center gap-3 px-3 pb-2.5">
        <p className="min-w-0 flex-1 text-[11px] text-muted-foreground max-sm:sr-only">{hint}</p>
        <ChatSendButton canSend={canSend} isStreaming={isStreaming} onStop={stop} />
      </div>
    </ChatComposer>
  );
}
