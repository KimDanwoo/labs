import { type RefObject, useEffect, useRef } from 'react';

export function useFocusOnOpen<T extends HTMLElement>(selector: string): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [selector]);

  return ref;
}
