'use client';

import { getLearnQuestionIds } from '@entities/question';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { LEARN_INDEX_QUERY_KEY } from '@features/learn-content/config/queryKeys';

const NO_LEARN_IDS: ReadonlySet<string> = new Set();

export function useLearnQuestionIds(): ReadonlySet<string> {
  const { data } = useQuery({ queryKey: LEARN_INDEX_QUERY_KEY, queryFn: getLearnQuestionIds, staleTime: Infinity });
  return useMemo(() => (data ? new Set(data) : NO_LEARN_IDS), [data]);
}
