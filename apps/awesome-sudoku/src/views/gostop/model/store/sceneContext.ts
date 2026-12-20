'use client';

import type { SceneDialog } from '@views/gostop/model/hooks/useSceneDialog';
import { createContext } from 'react';

export const SceneContext = createContext<SceneDialog | null>(null);
