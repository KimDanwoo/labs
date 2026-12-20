'use client';

import { SCENE_FOCUS_ATTRIBUTE } from '@views/gostop/config/scene';
import { useLayoutEffect, type RefObject } from 'react';

const restoreFocus = (opener: Element | null): void => {
  const canRestore = opener instanceof HTMLElement && opener.isConnected;
  if (canRestore) opener.focus();
};

export const useModalDialog = (ref: RefObject<HTMLDialogElement | null>): void => {
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    const opener = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>(`[${SCENE_FOCUS_ATTRIBUTE}]`)?.focus();
    return () => {
      dialog.close();
      restoreFocus(opener);
    };
  }, [ref]);
};
