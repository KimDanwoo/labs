'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

import { isPartnerTurnOpen } from '@shared/lib/chatMessages';
import { isEnterToSend } from '@shared/lib/isEnterToSend';

import { isConversationFull } from '@features/havruta/lib/havrutaConversation';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function useHavrutaComposer() {
  const { messages, isStreaming, send } = useHavrutaContext();
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hasFocusedRef = useRef(false);

  const isFull = isConversationFull(messages);
  const hasDraft = draft.trim().length > 0;
  const canSend = hasDraft && !isStreaming && !isFull;
  const hasFirstQuestion = !isStreaming && isPartnerTurnOpen(messages);

  useEffect(() => {
    const shouldFocus = hasFirstQuestion && !hasFocusedRef.current;
    if (!shouldFocus) return;
    hasFocusedRef.current = true;
    inputRef.current?.focus({ preventScroll: true });
  }, [hasFirstQuestion]);

  const submit = () => {
    if (!canSend) return;
    send(draft);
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
