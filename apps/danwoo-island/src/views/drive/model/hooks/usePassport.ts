import { useSyncExternalStore } from 'react';

import { type PassportSnapshot, passportStore } from '@views/drive/model/store/passportStore';

export function usePassport(): PassportSnapshot {
  return useSyncExternalStore(passportStore.subscribe, passportStore.getSnapshot, passportStore.getServerSnapshot);
}
