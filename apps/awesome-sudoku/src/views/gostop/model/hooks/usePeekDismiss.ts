'use client';

import { PEEK_ESCAPE_KEY } from '@views/gostop/config/stackPeek';
import { isPeekToggleTarget } from '@views/gostop/lib/stackPeek';
import { useEffect } from 'react';

export const usePeekDismiss = (isOpen: boolean, close: () => void): void => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      if (isPeekToggleTarget(event.target)) return;
      close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== PEEK_ESCAPE_KEY) return;
      close();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, close]);
};
