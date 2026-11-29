'use client';

import type { SceneDialog } from '@views/gostop/model/hooks/useSceneDialog';
import { SceneContext } from '@views/gostop/model/store/sceneContext';
import { useContext } from 'react';

export function useSceneContext(): SceneDialog {
  const scene = useContext(SceneContext);
  if (!scene) throw new Error('Scene.Root 안에서만 사용할 수 있어요');
  return scene;
}
