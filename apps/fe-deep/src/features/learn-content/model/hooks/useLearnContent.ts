'use client';

import { getLearnContent } from '@entities/question';
import { useQuery } from '@tanstack/react-query';

import { learnContentQueryKey } from '@features/learn-content/config/queryKeys';

export function useLearnContent(questionId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: learnContentQueryKey(questionId),
    queryFn: () => getLearnContent(questionId),
    enabled: isEnabled,
    staleTime: Infinity,
  });
}
