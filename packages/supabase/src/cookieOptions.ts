import type { CookieOptionsWithName } from '@supabase/ssr';

export function authCookieOptions(domain: string | undefined, isProduction: boolean): CookieOptionsWithName {
  const isSharedAcrossSubdomains = domain !== undefined;
  return {
    path: '/',
    sameSite: 'lax',
    secure: isSharedAcrossSubdomains || isProduction,
    ...(isSharedAcrossSubdomains ? { domain } : {}),
  };
}
