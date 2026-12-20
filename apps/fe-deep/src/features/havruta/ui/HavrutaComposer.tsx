'use client';

import { ChatComposer, ChatComposerInput, ChatSendButton } from '@shared/ui/chat';

import { HAVRUTA_MESSAGE_MAX_LENGTH } from '@features/havruta/config/havruta';
import {
  HAVRUTA_COMPOSER_HINT_ID,
  HAVRUTA_COMPOSER_ID,
  HAVRUTA_COMPOSER_ROWS,
} from '@features/havruta/config/havrutaUi';
import { useHavrutaComposer } from '@features/havruta/model/hooks/useHavrutaComposer';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';
import { HavrutaComposerHint } from '@features/havruta/ui/HavrutaComposerHint';

export function HavrutaComposer() {
  const { isFinished, isWrappingUp, isStreaming, stop } = useHavrutaContext();
  const { draft, setDraft, inputRef, canSend, isFull, handleSubmit, handleKeyDown } = useHavrutaComposer();
  const isClosed = isFinished || isWrappingUp;

  if (isClosed) return null;

  return (
    <ChatComposer onSubmit={handleSubmit}>
      <label htmlFor={HAVRUTA_COMPOSER_ID} className="sr-only">
        짝에게 답하기
      </label>
      <ChatComposerInput
        id={HAVRUTA_COMPOSER_ID}
        ref={inputRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={HAVRUTA_COMPOSER_ROWS}
        maxLength={HAVRUTA_MESSAGE_MAX_LENGTH}
        aria-describedby={HAVRUTA_COMPOSER_HINT_ID}
        placeholder="짝의 질문에 내 말로 설명해 보세요."
      />
      <div className="flex items-center gap-3 px-3 pb-2.5">
        <HavrutaComposerHint id={HAVRUTA_COMPOSER_HINT_ID} length={draft.length} isFull={isFull} />
        <ChatSendButton canSend={canSend} isStreaming={isStreaming} onStop={stop} />
      </div>
    </ChatComposer>
  );
}
