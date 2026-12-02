'use client';

import { useEffect } from 'react';

import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function useHavrutaConversation() {
  const { start, stop } = useHavrutaContext();

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);
}
