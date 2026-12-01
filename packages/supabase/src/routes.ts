import { NextResponse, type NextRequest } from 'next/server';

import { readSupabaseEnv } from '@repo/supabase/env';
import { NO_STORE_HEADERS, createLabRouteClient } from '@repo/supabase/server';
import {
  AUTH_NEXT_PARAM,
  AUTH_PATHS,
  DELETE_CONFIRM_FIELD,
  DELETE_CONFIRM_VALUE,
  resolveSafeRedirect,
  withAuthNotice,
  type AuthNotice,
} from '@repo/supabase/sites';

const SEE_OTHER = 303;
const FORBIDDEN = 403;

export interface AuthRouteOptions {
  accountPath: string;
}

function redirectNoStore(url: string, status?: number): NextResponse {
  return NextResponse.redirect(url, { status, headers: NO_STORE_HEADERS });
}

function redirectToAccount(request: NextRequest, options: AuthRouteOptions, notice?: AuthNotice): NextResponse {
  const origin = request.nextUrl.origin;
  const url = notice ? withAuthNotice(options.accountPath, origin, notice) : new URL(options.accountPath, origin).href;
  return redirectNoStore(url, SEE_OTHER);
}

function isSameOriginPost(request: NextRequest): boolean {
  return request.headers.get('origin') === request.nextUrl.origin;
}

function forbidden(): NextResponse {
  return new NextResponse(null, { status: FORBIDDEN, headers: NO_STORE_HEADERS });
}

export async function handleLogin(request: NextRequest, options: AuthRouteOptions): Promise<NextResponse> {
  if (!readSupabaseEnv()) return redirectToAccount(request, options, 'unavailable');
  const origin = request.nextUrl.origin;
  const callback = new URL(AUTH_PATHS.callback, origin);
  callback.searchParams.set(
    AUTH_NEXT_PARAM,
    resolveSafeRedirect(request.nextUrl.searchParams.get(AUTH_NEXT_PARAM), origin),
  );

  const supabase = await createLabRouteClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'kakao',
    options: { redirectTo: callback.href, skipBrowserRedirect: true },
  });
  if (error) return redirectToAccount(request, options, 'login-failed');
  return redirectNoStore(data.url);
}

export async function handleCallback(request: NextRequest, options: AuthRouteOptions): Promise<NextResponse> {
  if (!readSupabaseEnv()) return redirectToAccount(request, options, 'unavailable');
  const code = request.nextUrl.searchParams.get('code');
  if (!code) return redirectToAccount(request, options, 'login-failed');

  const supabase = await createLabRouteClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return redirectToAccount(request, options, 'login-failed');
  return redirectNoStore(
    resolveSafeRedirect(request.nextUrl.searchParams.get(AUTH_NEXT_PARAM), request.nextUrl.origin),
  );
}

export async function handleLogout(request: NextRequest): Promise<NextResponse> {
  if (!isSameOriginPost(request)) return forbidden();
  const home = new URL('/', request.nextUrl.origin).href;
  if (!readSupabaseEnv()) return redirectNoStore(home, SEE_OTHER);

  const supabase = await createLabRouteClient();
  await supabase.auth.signOut({ scope: 'local' });
  return redirectNoStore(home, SEE_OTHER);
}

export async function handleDeleteAccount(request: NextRequest, options: AuthRouteOptions): Promise<NextResponse> {
  if (!isSameOriginPost(request)) return forbidden();
  if (!readSupabaseEnv()) return redirectToAccount(request, options, 'unavailable');
  const form = await request.formData();
  const isConfirmed = form.get(DELETE_CONFIRM_FIELD) === DELETE_CONFIRM_VALUE;
  if (!isConfirmed) return redirectToAccount(request, options);

  const supabase = await createLabRouteClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return redirectToAccount(request, options);

  const { error } = await supabase.rpc('delete_my_account');
  if (error) return redirectToAccount(request, options, 'delete-failed');

  await supabase.auth.signOut({ scope: 'local' });
  return redirectToAccount(request, options, 'deleted');
}
