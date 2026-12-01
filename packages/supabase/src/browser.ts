import { createBrowserClient } from '@supabase/ssr';

import type { LabUser } from '@repo/supabase/authState';
import { readNickname } from '@repo/supabase/claims';
import { authCookieOptions } from '@repo/supabase/cookieOptions';
import { requireSupabaseEnv } from '@repo/supabase/env';

export function createLabBrowserClient() {
  const env = requireSupabaseEnv();
  return createBrowserClient(env.url, env.publishableKey, {
    cookieOptions: authCookieOptions(env.cookieDomain, process.env.NODE_ENV === 'production'),
  });
}

export async function loadLabUser(): Promise<LabUser | null> {
  const { data, error } = await createLabBrowserClient().auth.getClaims();
  if (error) throw error;
  if (!data) return null;
  return { id: data.claims.sub, nickname: readNickname(data.claims.user_metadata) };
}
