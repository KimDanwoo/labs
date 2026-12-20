'use client';

import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { useTypewriter } from '@views/gostop/model/hooks/useTypewriter';
import type { EndingChoice, SceneView } from '@views/gostop/model/types/scene';
import { useCallback, useMemo } from 'react';

export interface SceneDialog {
  view: SceneView;
  typed: string;
  rest: string;
  isTyping: boolean;
  isReducedMotion: boolean;
  handleAdvance: () => void;
  handleSkip: () => void;
  handleClose: () => void;
  handleChoose: (choice: EndingChoice) => void;
}

export const useSceneDialog = (): SceneDialog | null => {
  const { scene, isReducedMotion } = useGostopContext();
  const { view, next, skip, close, choose } = scene;
  const text = view?.text ?? '';
  const typewriter = useTypewriter(view?.lineKey ?? '', text.length, isReducedMotion);
  const isChoosing = view?.isChoosing ?? false;

  const handleAdvance = useCallback(() => {
    if (typewriter.isTyping) {
      typewriter.complete();
      return;
    }
    if (!isChoosing) next();
  }, [typewriter, isChoosing, next]);

  return useMemo(() => {
    if (!view) return null;
    return {
      view,
      typed: text.slice(0, typewriter.shown),
      rest: text.slice(typewriter.shown),
      isTyping: typewriter.isTyping,
      isReducedMotion,
      handleAdvance,
      handleSkip: skip,
      handleClose: close,
      handleChoose: choose,
    };
  }, [view, text, typewriter, isReducedMotion, handleAdvance, skip, close, choose]);
};
