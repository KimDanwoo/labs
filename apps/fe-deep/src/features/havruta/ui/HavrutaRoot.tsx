'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

import { useHavruta } from '@features/havruta/model/hooks/useHavruta';
import { HavrutaContext } from '@features/havruta/model/store/havrutaContext';

interface HavrutaRootProps {
  questionId: string;
  children: ReactNode;
}

export function HavrutaRoot({ questionId, children }: HavrutaRootProps) {
  const havruta = useHavruta(questionId);

  return (
    <HavrutaContext.Provider value={havruta}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </HavrutaContext.Provider>
  );
}
