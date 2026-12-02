'use client';

import { useCallback, useLayoutEffect, useRef } from 'react';

import { HAVRUTA_NEAR_BOTTOM_PX } from '@features/havruta/config/havrutaUi';

export function useStickToBottom<T extends HTMLElement>(contentSignature: string) {
  const containerRef = useRef<T | null>(null);
  const isNearBottomRef = useRef(true);

  const followBottom = useCallback(() => {
    const container = containerRef.current;
    const shouldFollow = container !== null && isNearBottomRef.current;
    if (!shouldFollow) return;
    container.scrollTop = container.scrollHeight;
  }, []);

  const attachContainer = useCallback(
    (container: T) => {
      containerRef.current = container;
      const observer = new ResizeObserver(followBottom);
      observer.observe(container);
      return () => {
        observer.disconnect();
        containerRef.current = null;
      };
    },
    [followBottom],
  );

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const distance = container.scrollHeight - container.scrollTop - container.clientHeight;
    isNearBottomRef.current = distance <= HAVRUTA_NEAR_BOTTOM_PX;
  }, []);

  useLayoutEffect(() => {
    followBottom();
  }, [contentSignature, followBottom]);

  return { containerRef: attachContainer, handleScroll };
}
