'use client';

import { createContext } from 'react';

import type { VizPlayerModel } from '@features/learn-content/model/hooks/useVizPlayer';

export const VizPlayerContext = createContext<VizPlayerModel | null>(null);
