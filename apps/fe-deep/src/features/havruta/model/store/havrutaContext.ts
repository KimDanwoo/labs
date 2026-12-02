'use client';

import { createContext } from 'react';

import type { HavrutaModel } from '@features/havruta/model/hooks/useHavruta';

export const HavrutaContext = createContext<HavrutaModel | null>(null);
