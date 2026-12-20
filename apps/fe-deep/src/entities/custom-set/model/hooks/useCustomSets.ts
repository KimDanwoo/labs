'use client';

import { useSyncExternalStore } from 'react';

import {
  getCustomSetsSnapshot,
  getServerCustomSetsSnapshot,
  subscribeCustomSets,
} from '@entities/custom-set/model/services/customSetStorage';
import type { CustomSet } from '@entities/custom-set/model/types/types';

export function useCustomSets(): CustomSet[] {
  return useSyncExternalStore(subscribeCustomSets, getCustomSetsSnapshot, getServerCustomSetsSnapshot);
}
