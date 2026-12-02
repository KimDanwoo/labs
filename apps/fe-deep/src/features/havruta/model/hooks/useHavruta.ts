'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { streamHavrutaReply } from '@features/havruta/api/havrutaApi';
import { appendPartnerText, havrutaErrorMessage, withoutEmptyMessages } from '@features/havruta/lib/havrutaMessages';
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
  isFinished: boolean;
  start: () => void;
  send: (text: string) => void;
  wrapUp: () => void;
  stop: () => void;
  reset: () => void;
}

export function useHavruta(questionId: string): HavrutaModel {
  const [messages, setMessages] = useState<HavrutaMessage[]>([]);
  const [status, setStatus] = useState<HavrutaStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => controllerRef.current?.abort(), []);
  useEffect(() => stop, [stop]);

  const request = useCallback(
    async (history: HavrutaMessage[], mode: HavrutaMode) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setStatus('streaming');
      setError(null);
      let reply = '';
      const handleText = (text: string) => {
        reply += text;
        if (mode === 'chat') setMessages((current) => appendPartnerText(current, text));
      };
      try {
        await streamHavrutaReply(
          { questionId, mode, messages: withoutEmptyMessages(history) },
          handleText,
          controller.signal,
        );
        if (mode === 'wrap-up') setSummary(reply);
        setStatus(mode === 'wrap-up' ? 'done' : 'idle');
      } catch (caught) {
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

  const reset = useCallback(() => {
    stop();
    setMessages([]);
    setSummary(null);
    setError(null);
    setStatus('idle');
  }, [stop]);

  const verdict = useMemo(() => (summary ? readHavrutaVerdict(summary) : null), [summary]);
  const visibleSummary = useMemo(() => (summary ? stripHavrutaVerdict(summary) : null), [summary]);

  return {
    messages,
    status,
    error,
    verdict,
    summary: visibleSummary,
    isStreaming: status === 'streaming',
    isFinished: status === 'done',
    start,
    send,
    wrapUp,
    stop,
    reset,
  };
}
