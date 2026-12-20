import { useEffect, useState } from 'react';

import { TOAST_DURATION } from '@views/drive/config/passport';
import { type IslandPlace, STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { type ToastCopy, toastCopy } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { type PassportToast, TOAST_KIND } from '@views/drive/model/store/passportStore';

interface StampToastView {
  readonly id: number;
  readonly kind: string;
  readonly copy: ToastCopy;
  readonly place: IslandPlace | null;
}

function durationOf(toast: PassportToast): number {
  return toast.kind === TOAST_KIND.stamp ? TOAST_DURATION[toast.milestone] : TOAST_DURATION[toast.kind];
}

function styleOf(toast: PassportToast): string {
  return toast.kind === TOAST_KIND.stamp ? toast.milestone : toast.kind;
}

export function useStampToast(): StampToastView | null {
  const { toast } = usePassport();
  const progress = toast?.progress;
  const [expiredId, setExpiredId] = useState(0);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setExpiredId(toast.id), durationOf(toast));
    return () => clearTimeout(timer);
  }, [toast]);

  const isHidden = !toast || !progress || toast.id === expiredId;
  if (isHidden) return null;
  const copy = toastCopy(toast, progress, STAMP_PLACES);
  if (!copy) return null;
  const placeName = toast.kind === TOAST_KIND.stamp ? toast.place : null;
  const place = STAMP_PLACES.find(({ respawnName }) => respawnName === placeName) ?? null;
  return { id: toast.id, kind: styleOf(toast), copy, place };
}
