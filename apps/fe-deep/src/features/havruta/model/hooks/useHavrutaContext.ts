'use client';

import { useContext } from 'react';

import type { HavrutaModel } from '@features/havruta/model/hooks/useHavruta';
import { HavrutaContext } from '@features/havruta/model/store/havrutaContext';

export function useHavrutaContext(): HavrutaModel {
  const havruta = useContext(HavrutaContext);
  if (!havruta) throw new Error('Havruta.Root 안에서만 사용할 수 있습니다');
  return havruta;
}
