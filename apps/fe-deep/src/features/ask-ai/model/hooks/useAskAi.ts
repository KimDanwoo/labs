'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { appendPartnerText, withoutEmptyMessages, type ChatMessage } from '@shared/lib/chatMessages';

import { streamAskAiReply } from '@features/ask-ai/api/askAiApi';
import type { AskAiMode } from '@features/ask-ai/model/types/askAi';

export type AskAiStatus = 'idle' | 'streaming' | 'error';

export interface AskAiModel {
  isOpen: boolean;
  mode: AskAiMode;
  messages: ChatMessage[];
  error: string | null;
  isStreaming: boolean;
  open: () => void;
  close: () => void;
  ask: (text: string) => void;
  retry: () => void;
  stop: () => void;
}

function askAiErrorMessage(caught: unknown): string {
  return caught instanceof Error ? caught.message : 'AI에게 묻는 중 문제가 생겼어요.';
}

export function useAskAi(questionId: string, mode: AskAiMode): AskAiModel {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<AskAiStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [lastHistory, setLastHistory] = useState<ChatMessage[] | null>(null);
  const [trackedQuestionId, setTrackedQuestionId] = useState(questionId);
  const controllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => controllerRef.current?.abort(), []);
  useEffect(() => stop, [questionId, stop]);

  const isNewQuestion = trackedQuestionId !== questionId;
  if (isNewQuestion) {
    setTrackedQuestionId(questionId);
    setIsOpen(false);
    setMessages([]);
    setStatus('idle');
    setError(null);
    setLastHistory(null);
  }

  const request = useCallback(
    async (history: ChatMessage[]) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      const isCurrent = () => controllerRef.current === controller;
      setLastHistory(history);
      setStatus('streaming');
      setError(null);
      const handleText = (text: string) => {
        if (!isCurrent()) return;
        setMessages((current) => appendPartnerText(current, text));
      };
      try {
        await streamAskAiReply(
          { questionId, mode, messages: withoutEmptyMessages(history) },
          handleText,
          controller.signal,
        );
        if (!isCurrent()) return;
        setStatus('idle');
      } catch (caught) {
        if (!isCurrent()) return;
        const isCancelled = controller.signal.aborted;
        setError(isCancelled ? null : askAiErrorMessage(caught));
        setStatus(isCancelled ? 'idle' : 'error');
      }
    },
    [questionId, mode],
  );

  const ask = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const next: ChatMessage[] = [...messages, { role: 'learner', text: trimmed }];
      setMessages(next);
      void request(next);
    },
    [messages, request],
  );

  const retry = useCallback(() => {
    if (!lastHistory) return;
    setMessages(lastHistory);
    void request(lastHistory);
  }, [lastHistory, request]);

  const open = useCallback(() => setIsOpen(true), []);

  const close = useCallback(() => {
    stop();
    setIsOpen(false);
  }, [stop]);

  return { isOpen, mode, messages, error, isStreaming: status === 'streaming', open, close, ask, retry, stop };
}
