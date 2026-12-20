export interface LabSite {
  id: string;
  name: string;
  origin: string;
  schema: string | null;
}

export const LAB_SITES = [
  { id: 'fedeep', name: '프딥', origin: 'https://fe-deep.danwoo.dev', schema: null },
  { id: 'game', name: '게임', origin: 'https://game.danwoo.dev', schema: null },
] as const satisfies readonly LabSite[];

export const AUTH_PATHS = {
  login: '/auth/login',
  callback: '/auth/callback',
  logout: '/auth/logout',
  deleteAccount: '/auth/delete-account',
} as const;

export const AUTH_NEXT_PARAM = 'next';
export const AUTH_NOTICE_PARAM = 'auth';
export const DELETE_CONFIRM_FIELD = 'confirm';
export const DELETE_CONFIRM_VALUE = 'delete-everything';

export type AuthNotice = 'login-failed' | 'delete-failed' | 'deleted' | 'unavailable';

const AUTH_NOTICES: readonly AuthNotice[] = ['login-failed', 'delete-failed', 'deleted', 'unavailable'];
const CONTROL_CHARACTER = /[\u0000-\u001f\u007f]/;

function parseUrl(value: string, base: string): URL | null {
  try {
    return new URL(value, base);
  } catch {
    return null;
  }
}

export function resolveSafeRedirect(next: string | null, currentOrigin: string): string {
  const fallback = new URL('/', currentOrigin);
  const isUnusable = !next || CONTROL_CHARACTER.test(next);
  if (isUnusable) return fallback.href;

  const target = parseUrl(next, currentOrigin);
  const allowedOrigins = new Set<string>([fallback.origin, ...LAB_SITES.map((site) => site.origin)]);
  const isAllowed = target !== null && allowedOrigins.has(target.origin);
  return isAllowed ? target.href : fallback.href;
}

export function loginHref(returnPath: string): string {
  const params = new URLSearchParams({ [AUTH_NEXT_PARAM]: returnPath });
  return `${AUTH_PATHS.login}?${params.toString()}`;
}

export function withAuthNotice(path: string, currentOrigin: string, notice: AuthNotice): string {
  const url = new URL(path, currentOrigin);
  url.searchParams.set(AUTH_NOTICE_PARAM, notice);
  return url.href;
}

export function toAuthNotice(value: string | null | undefined): AuthNotice | null {
  return AUTH_NOTICES.find((notice) => notice === value) ?? null;
}
