'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';

import { LAB_AUTH_QUERY_KEY, toLabAuthState, type LabAuthState } from '@repo/supabase/authState';
import { loadLabUser } from '@repo/supabase/browser';
import { readSupabaseEnv } from '@repo/supabase/env';
import { AUTH_NOTICE_PARAM, loginHref, toAuthNotice, type AuthNotice } from '@repo/supabase/sites';

export const AUTH_NOTICE_TEXT: Record<AuthNotice, string> = {
  'login-failed': '로그인하지 못했어요. 다시 시도해 주세요.',
  'delete-failed': '계정을 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요.',
  deleted: '계정과 모든 사이트 기록을 삭제했어요.',
  unavailable: '지금은 로그인을 쓸 수 없어요.',
};

export function useLabAuth(): LabAuthState {
  const isAvailable = readSupabaseEnv() !== null;
  const query = useQuery({
    queryKey: LAB_AUTH_QUERY_KEY,
    queryFn: loadLabUser,
    enabled: isAvailable,
    staleTime: 0,
    refetchOnWindowFocus: 'always',
  });
  return toLabAuthState({ isAvailable, isPending: query.isPending, isError: query.isError, user: query.data });
}

export function useLoginHref(): string {
  return loginHref(usePathname());
}

export function useAuthNotice(): AuthNotice | null {
  return toAuthNotice(useSearchParams().get(AUTH_NOTICE_PARAM));
}
