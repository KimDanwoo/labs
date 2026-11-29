import { useEffect, useState } from 'react';

export interface Flash<T> {
  id: number;
  value: T;
}

export const useFlash = <T>(value: T | null, durationMs: number): Flash<T> | null => {
  const [seenValue, setSeenValue] = useState(value);
  const [flash, setFlash] = useState<Flash<T> | null>(null);

  if (seenValue !== value) {
    setSeenValue(value);
    if (value !== null) setFlash({ id: (flash?.id ?? 0) + 1, value });
  }

  useEffect(() => {
    if (!flash) return undefined;
    const timer = setTimeout(() => setFlash(null), durationMs);
    return () => clearTimeout(timer);
  }, [flash, durationMs]);

  return flash;
};
