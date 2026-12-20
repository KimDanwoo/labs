'use client';

import { useQuery } from '@tanstack/react-query';

import { getAskAiAvailability } from '@features/ask-ai/api/askAiApi';
import { ASK_AI_AVAILABILITY_QUERY_KEY } from '@features/ask-ai/config/askAi';

export function useAskAiAvailability(): boolean {
  const { data } = useQuery({
    queryKey: ASK_AI_AVAILABILITY_QUERY_KEY,
    queryFn: getAskAiAvailability,
    staleTime: Infinity,
    retry: false,
  });
  return data === true;
}
