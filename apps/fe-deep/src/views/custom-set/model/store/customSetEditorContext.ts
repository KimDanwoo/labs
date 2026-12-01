'use client';

import { createContext } from 'react';

import type { CustomSetEditorModel } from '@views/custom-set/model/hooks/useCustomSetEditor';

export const CustomSetEditorContext = createContext<CustomSetEditorModel | null>(null);
