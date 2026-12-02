'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { appendPartnerText, withoutEmptyMessages } from '@shared/lib/chatMessages';

import { streamHavrutaReply } from '@features/havruta/api/havrutaApi';
import { havrutaErrorMessage } from '@features/havruta/lib/havrutaMessages';
import { readHavrutaVerdict, stripHavrutaVerdict } from '@features/havruta/lib/havrutaVerdict';
import type { HavrutaMessage, HavrutaMode, HavrutaVerdict } from '@features/havruta/model/types/havruta';

export type HavrutaStatus = 'idle' | 'streaming' | 'done' | 'error';

export interface HavrutaModel {
  messages: HavrutaMessage[];
  status: HavrutaStatus;
  error: string | null;
  verdict: HavrutaVerdict | null;
  summary: string | null;
  isStreaming: boolean;
  isWrappingUp: boolean;
  isFinished: boolean;
  hasSummary: boolean;
  start: () => void;
  restart: () => void;
  retry: () => void;
  send: (text: string) => void;
  wrapUp: () => void;
  stop: () => void;
  reset: () => void;
}

interface HavrutaRequestEntry {
  history: HavrutaMessage[];
  mode: HavrutaMode;
}

export function useHavruta(questionId: string): HavrutaModel {
  const [messages, setMessages] = useState<HavrutaMessage[]>([]);
  const [status, setStatus] = useState<HavrutaStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<HavrutaRequestEntry | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => controllerRef.current?.abort(), []);
  useEffect(() => stop, [stop]);

  const request = useCallback(
    async (history: HavrutaMessage[], mode: HavrutaMode) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      const isCurrent = () => controllerRef.current === controller;
      setLastRequest({ history, mode });
      setStatus('streaming');
      setError(null);
      let reply = '';
      const handleText = (text: string) => {
        if (!isCurrent()) return;
        reply += text;
        if (mode === 'chat') setMessages((current) => appendPartnerText(current, text));
      };
      try {
        await streamHavrutaReply(
          { questionId, mode, messages: withoutEmptyMessages(history) },
          handleText,
          controller.signal,
        );
        if (!isCurrent()) return;
        if (mode === 'wrap-up') setSummary(reply);
        setStatus(mode === 'wrap-up' ? 'done' : 'idle');
      } catch (caught) {
        if (!isCurrent()) return;
        const isCancelled = controller.signal.aborted;
        setError(isCancelled ? null : havrutaErrorMessage(caught));
        setStatus(isCancelled ? 'idle' : 'error');
      }
    },
    [questionId],
  );

  const start = useCallback(() => {
    setMessages([]);
    setSummary(null);
    void request([], 'chat');
  }, [request]);

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const next: HavrutaMessage[] = [...messages, { role: 'learner', text: trimmed }];
      setMessages(next);
      void request(next, 'chat');
    },
    [messages, request],
  );

  const wrapUp = useCallback(() => void request(messages, 'wrap-up'), [messages, request]);

  const retry = useCallback(() => {
    if (!lastRequest) {
      start();
      return;
    }
    setMessages(lastRequest.history);
    void request(lastRequest.history, lastRequest.mode);
  }, [lastRequest, request, start]);

  const reset = useCallback(() => {
    stop();
    setMessages([]);
    setSummary(null);
    setError(null);
    setLastRequest(null);
    setStatus('idle');
  }, [stop]);

  const restart = useCallback(() => {
    reset();
    void request([], 'chat');
  }, [reset, request]);

  const verdict = useMemo(() => (summary ? readHavrutaVerdict(summary) : null), [summary]);
  const isStreaming = status === 'streaming';
  const visibleSummary = useMemo(() => (summary ? stripHavrutaVerdict(summary) : null), [summary]);

  return {
    messages,
    status,
    error,
    verdict,
    summary: visibleSummary,
    isStreaming,
    isWrappingUp: isStreaming && lastRequest?.mode === 'wrap-up',
    isFinished: status === 'done',
    hasSummary: status === 'done' && visibleSummary !== null,
    start,
    restart,
    retry,
    send,
    wrapUp,
    stop,
    reset,
  };
}
