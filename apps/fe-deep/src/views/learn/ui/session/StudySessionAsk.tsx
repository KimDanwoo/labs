'use client';

import type { KeyboardEvent } from 'react';

import { AskAi, useAskAiContext } from '@features/ask-ai';

export function StudySessionAsk() {
  const { isOpen } = useAskAiContext();

  if (!isOpen) return null;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => event.stopPropagation();

  return (
    <div onKeyDown={handleKeyDown} className="flex min-h-0 flex-1 flex-col gap-3">
      <AskAi.Suggestions />
      <AskAi.Messages />
      <AskAi.Error />
      <AskAi.Composer />
    </div>
  );
}
