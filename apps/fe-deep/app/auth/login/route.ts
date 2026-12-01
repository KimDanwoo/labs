import type { NextRequest } from 'next/server';

import { handleLogin } from '@repo/supabase/routes';

import { AUTH_ROUTE_OPTIONS } from '@features/lab-auth';

export function GET(request: NextRequest) {
  return handleLogin(request, AUTH_ROUTE_OPTIONS);
}
