import { guardUntil, isGuarded } from '@views/gostop/lib/tapGuard';
import { useMemo, useRef } from 'react';

export interface TapGuard {
  hush: () => void;
  isHushed: () => boolean;
}

export const useTapGuard = (ms: number): TapGuard => {
  const untilRef = useRef(0);

  return useMemo(
    () => ({
      hush: () => {
        untilRef.current = guardUntil(performance.now(), ms);
      },
      isHushed: () => isGuarded(performance.now(), untilRef.current),
    }),
    [ms],
  );
};
