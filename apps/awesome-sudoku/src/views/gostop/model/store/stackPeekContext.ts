'use client';

import type { StackPeekControl } from '@views/gostop/model/hooks/useStackPeek';
import { createContext } from 'react';

export const StackPeekContext = createContext<StackPeekControl | null>(null);
