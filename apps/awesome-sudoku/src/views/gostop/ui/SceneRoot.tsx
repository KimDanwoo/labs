'use client';

import { useSceneDialog } from '@views/gostop/model/hooks/useSceneDialog';
import { SceneContext } from '@views/gostop/model/store/sceneContext';
import { SceneFrame } from '@views/gostop/ui/SceneFrame';
import type { ReactNode } from 'react';

interface SceneRootProps {
  children: ReactNode;
}

export function SceneRoot({ children }: SceneRootProps) {
  const dialog = useSceneDialog();
  if (!dialog) return null;

  return (
    <SceneContext.Provider value={dialog}>
      <SceneFrame>{children}</SceneFrame>
    </SceneContext.Provider>
  );
}
