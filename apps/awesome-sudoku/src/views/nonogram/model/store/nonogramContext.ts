'use client';

import type { NonogramGame } from '@views/nonogram/model/hooks/useNonogramGame';
import { createContext } from 'react';

export const NonogramContext = createContext<NonogramGame | null>(null);
