import { useEffect } from 'react';

import { FINALE_OPEN_DELAY } from '@views/drive/config/passport';
import { MILESTONE } from '@views/drive/lib/engine/game/passportRules';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { passportStore, TOAST_KIND } from '@views/drive/model/store/passportStore';

export function useFinaleOpening(): void {
  const { toast } = usePassport();
  const isFinale = toast?.kind === TOAST_KIND.stamp && toast.milestone === MILESTONE.complete;
  const finaleId = isFinale ? toast.id : null;

  useEffect(() => {
    if (finaleId === null) return undefined;
    const timer = setTimeout(passportStore.openBookOnNextMap, FINALE_OPEN_DELAY);
    return () => clearTimeout(timer);
  }, [finaleId]);
}
