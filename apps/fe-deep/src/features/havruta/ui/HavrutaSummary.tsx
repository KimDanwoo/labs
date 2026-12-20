'use client';

import type { ReactNode } from 'react';

import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';
import { HavrutaSummaryPending } from '@features/havruta/ui/HavrutaSummaryPending';
import { HavrutaSummaryResult } from '@features/havruta/ui/HavrutaSummaryResult';

interface HavrutaSummaryProps {
  children: ReactNode;
}

export function HavrutaSummary({ children }: HavrutaSummaryProps) {
  const { summary, verdict, isFinished, isWrappingUp } = useHavrutaContext();
  const hasResult = isFinished && summary !== null;

  if (isWrappingUp) return <HavrutaSummaryPending />;
  if (!hasResult) return null;
  return (
    <HavrutaSummaryResult summary={summary} verdict={verdict}>
      {children}
    </HavrutaSummaryResult>
  );
}
