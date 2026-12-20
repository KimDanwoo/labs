import { useEffect } from 'react';

interface AdvanceKeysOptions {
  isActive: boolean;
  isFlipped: boolean;
  onFlip: () => void;
  onNext: () => void;
}

export function useAdvanceKeys({ isActive, isFlipped, onFlip, onNext }: AdvanceKeysOptions) {
  useEffect(() => {
    if (!isActive) return undefined;

    function handleKeyDown(e: KeyboardEvent) {
      const isTypingInField = e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement;
      const isOnButton = e.target instanceof HTMLButtonElement;
      const isAdvanceKey = e.key === ' ' || e.key === 'Enter';
      if (isTypingInField) return;
      if (isOnButton) return;
      if (!isAdvanceKey) return;

      e.preventDefault();
      if (isFlipped) onNext();
      else onFlip();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, isFlipped, onFlip, onNext]);
}
