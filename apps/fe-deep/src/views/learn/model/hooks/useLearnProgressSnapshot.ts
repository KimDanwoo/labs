'use client';

import { useMemo, useSyncExternalStore } from 'react';

import { readLearnProgressRaw, subscribeLearnProgress } from '@views/learn/api/learnProgressStorage';
import { parseLearnProgress, type LearnProgress } from '@views/learn/lib/learnProgress';

const readServerSnapshot = (): string | null => null;

export function useLearnProgressSnapshot(): LearnProgress | null {
  const raw = useSyncExternalStore(subscribeLearnProgress, readLearnProgressRaw, readServerSnapshot);
  return useMemo(() => parseLearnProgress(raw), [raw]);
}
