'use client';

import { HAVRUTA_MESSAGE_MAX_LENGTH } from '@features/havruta/config/havruta';
import {
  HAVRUTA_COMPOSER_HINT_ID,
  HAVRUTA_COMPOSER_ID,
  HAVRUTA_COMPOSER_ROWS,
} from '@features/havruta/config/havrutaUi';
import { useHavrutaComposer } from '@features/havruta/model/hooks/useHavrutaComposer';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';
import { HavrutaComposerHint } from '@features/havruta/ui/HavrutaComposerHint';
import { HavrutaSendButton } from '@features/havruta/ui/HavrutaSendButton';

export function HavrutaComposer() {
  const { isFinished, isWrappingUp } = useHavrutaContext();
  const { draft, setDraft, inputRef, canSend, isFull, handleSubmit, handleKeyDown } = useHavrutaComposer();
  const isClosed = isFinished || isWrappingUp;

  if (isClosed) return null;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border/60 bg-background transition-colors focus-within:border-primary/50 focus-within:ring-[3px] focus-within:ring-ring/50"
    >
      <label htmlFor={HAVRUTA_COMPOSER_ID} className="sr-only">
        짝에게 답하기
      </label>
      <textarea
        id={HAVRUTA_COMPOSER_ID}
        ref={inputRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={HAVRUTA_COMPOSER_ROWS}
        maxLength={HAVRUTA_MESSAGE_MAX_LENGTH}
        aria-describedby={HAVRUTA_COMPOSER_HINT_ID}
        placeholder="짝의 질문에 내 말로 설명해 보세요."
        className="block w-full scroll-mb-[calc(var(--footer-height,0px)+3.5rem)] resize-none bg-transparent px-3 pt-3 text-base leading-relaxed outline-none placeholder:text-muted-foreground/60 sm:text-sm"
      />
      <div className="flex items-center gap-3 px-3 pb-2.5">
        <HavrutaComposerHint id={HAVRUTA_COMPOSER_HINT_ID} length={draft.length} isFull={isFull} />
        <HavrutaSendButton canSend={canSend} />
      </div>
    </form>
  );
}
