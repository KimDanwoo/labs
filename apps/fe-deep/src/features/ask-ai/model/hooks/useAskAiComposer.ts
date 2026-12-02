'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

import { isEnterToSend } from '@shared/lib/isEnterToSend';

import { ASK_AI_MAX_MESSAGES } from '@features/ask-ai/config/askAi';
import { useAskAiContext } from '@features/ask-ai/model/hooks/useAskAiContext';

const NEXT_EXCHANGE_SIZE = 2;

export function useAskAiComposer() {
  const { messages, isStreaming, ask } = useAskAiContext();
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isFull = messages.length + NEXT_EXCHANGE_SIZE > ASK_AI_MAX_MESSAGES;
  const hasDraft = draft.trim().length > 0;
  const canSend = hasDraft && !isStreaming && !isFull;

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const submit = () => {
    if (!canSend) return;
    ask(draft);
    setDraft('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isEnterToSend(event)) return;
    event.preventDefault();
    submit();
  };

  return { draft, setDraft, inputRef, canSend, isFull, handleSubmit, handleKeyDown };
}
