import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

import { authCookieOptions } from '@repo/supabase/cookieOptions';
import { requireSupabaseEnv } from '@repo/supabase/env';

export const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
  Expires: '0',
  Pragma: 'no-cache',
} as const;

export async function createLabRouteClient() {
  const env = requireSupabaseEnv();
  const cookieStore = await cookies();
  return createServerClient(env.url, env.publishableKey, {
    cookieOptions: authCookieOptions(env.cookieDomain, process.env.NODE_ENV === 'production'),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      },
    },
  });
}
