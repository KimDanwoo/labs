'use client';

import { getLearnQuestionIds } from '@entities/question';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { LEARN_INDEX_QUERY_KEY } from '@features/learn-content/config/queryKeys';

const NO_LEARN_IDS: ReadonlySet<string> = new Set();

export interface LearnQuestionIds {
  ids: ReadonlySet<string>;
  isLoaded: boolean;
}

export function useLearnQuestionIds(): LearnQuestionIds {
  const { data, isSuccess, isError } = useQuery({
    queryKey: LEARN_INDEX_QUERY_KEY,
    queryFn: getLearnQuestionIds,
    staleTime: Infinity,
  });
  const ids = useMemo(() => (data ? new Set(data) : NO_LEARN_IDS), [data]);
  return { ids, isLoaded: isSuccess || isError };
}
