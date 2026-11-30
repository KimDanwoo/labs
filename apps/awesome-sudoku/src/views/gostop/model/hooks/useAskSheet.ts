import { useCallback, useMemo, useState } from 'react';

export interface AskSheet {
  isOpen: boolean;
  isClosed: boolean;
  open: () => void;
  close: () => void;
}

export const useAskSheet = (isAsking: boolean): AskSheet => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [wasAsking, setWasAsking] = useState(isAsking);

  if (wasAsking !== isAsking) {
    setWasAsking(isAsking);
    setIsDismissed(false);
  }

  const open = useCallback(() => setIsDismissed(false), []);
  const close = useCallback(() => setIsDismissed(true), []);

  return useMemo(
    () => ({ isOpen: isAsking && !isDismissed, isClosed: isAsking && isDismissed, open, close }),
    [isAsking, isDismissed, open, close],
  );
};
