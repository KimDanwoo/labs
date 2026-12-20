'use client';

import { useQuery } from '@tanstack/react-query';

import { getHavrutaAvailability } from '@features/havruta/api/havrutaApi';
import { HAVRUTA_AVAILABILITY_QUERY_KEY } from '@features/havruta/config/queryKeys';

export function useHavrutaAvailability(): boolean {
  const { data } = useQuery({
    queryKey: HAVRUTA_AVAILABILITY_QUERY_KEY,
    queryFn: getHavrutaAvailability,
    staleTime: Infinity,
    retry: false,
  });
  return data === true;
}
