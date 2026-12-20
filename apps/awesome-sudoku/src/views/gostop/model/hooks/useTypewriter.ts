'use client';

import { TYPE_MS } from '@views/gostop/config/scene';
import { useCallback, useEffect, useMemo, useState } from 'react';

export interface Typewriter {
  shown: number;
  isTyping: boolean;
  complete: () => void;
}

interface TypeProgress {
  key: string;
  count: number;
}

export const useTypewriter = (key: string, length: number, isInstant: boolean): Typewriter => {
  const [progress, setProgress] = useState<TypeProgress>({ key, count: 0 });
  const typed = progress.key === key ? progress.count : 0;
  const shown = isInstant ? length : Math.min(typed, length);
  const isTyping = shown < length;

  useEffect(() => {
    if (!isTyping) return undefined;
    const timer = setTimeout(() => setProgress({ key, count: shown + 1 }), TYPE_MS);
    return () => clearTimeout(timer);
  }, [isTyping, key, shown]);

  const complete = useCallback(() => setProgress({ key, count: length }), [key, length]);

  return useMemo(() => ({ shown, isTyping, complete }), [shown, isTyping, complete]);
};
