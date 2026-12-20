'use client';

import { isControlTarget } from '@views/gostop/lib/focus';
import { sceneKeyOf } from '@views/gostop/lib/scene';
import type { SceneKey } from '@views/gostop/model/types/scene';
import { useEffect, type RefObject } from 'react';

export const useSceneKeys = (ref: RefObject<HTMLElement | null>, handlers: Record<SceneKey, () => void>): void => {
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = sceneKeyOf(event.key, isControlTarget(event.target));
      if (!action) return;
      event.preventDefault();
      event.stopPropagation();
      handlers[action]();
    };
    element.addEventListener('keydown', handleKeyDown);
    return () => element.removeEventListener('keydown', handleKeyDown);
  }, [ref, handlers]);
};
