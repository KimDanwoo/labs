import type { TapGuard } from '@views/gostop/model/hooks/useTapGuard';
import { useCallback, useMemo, useState } from 'react';

export interface CapturedSheetControl {
  isCapturedOpen: boolean;
  openCaptured: () => void;
  closeCaptured: () => void;
}

export const useCapturedSheet = (isBlocked: boolean, guard: TapGuard): CapturedSheetControl => {
  const [isRequested, setIsRequested] = useState(false);
  const [wasBlocked, setWasBlocked] = useState(isBlocked);

  if (wasBlocked !== isBlocked) {
    setWasBlocked(isBlocked);
    if (isBlocked) setIsRequested(false);
  }

  const openCaptured = useCallback(() => {
    if (!guard.isHushed()) setIsRequested(true);
  }, [guard]);

  const closeCaptured = useCallback(() => {
    guard.hush();
    setIsRequested(false);
  }, [guard]);

  return useMemo(
    () => ({ isCapturedOpen: isRequested, openCaptured, closeCaptured }),
    [isRequested, openCaptured, closeCaptured],
  );
};
