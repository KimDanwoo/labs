'use client';

import { useCallback, useState } from 'react';

export function useIsTruncated<T extends HTMLElement>() {
  const [isTruncated, setIsTruncated] = useState(false);

  const measureRef = useCallback((element: T) => {
    const measure = () => setIsTruncated(element.scrollWidth > element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { measureRef, isTruncated };
}
