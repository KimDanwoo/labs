'use client';

import type { KeyboardEvent } from 'react';

import { type VizKeyAction, vizKeyAction } from '@features/learn-content/lib/vizPosition';
import type { VizPlayerModel } from '@features/learn-content/model/hooks/useVizPlayer';

export function useVizKeys({ goPrev, goNext, togglePlay }: VizPlayerModel) {
  const actions: Record<VizKeyAction, () => void> = { prev: goPrev, next: goNext, toggle: togglePlay };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target instanceof HTMLElement ? event.target : event.currentTarget;
    const action = vizKeyAction({
      key: event.key,
      tagName: target.tagName,
      isContentEditable: target.isContentEditable,
      hasModifier: event.altKey || event.ctrlKey || event.metaKey || event.shiftKey,
    });
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    actions[action]();
  };

  return handleKeyDown;
}
