'use client';

import { useEffect, useRef, type RefObject } from 'react';

export function useSaveOnLeave(save: () => void, hasSavedRef: RefObject<boolean>) {
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  useEffect(
    () => () => {
      if (hasSavedRef.current) return;
      saveRef.current();
    },
    [hasSavedRef],
  );
}
