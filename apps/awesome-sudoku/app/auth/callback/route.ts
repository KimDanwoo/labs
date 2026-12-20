import type { NextRequest } from 'next/server';

import { handleCallback } from '@repo/supabase/routes';

import { AUTH_ROUTE_OPTIONS } from '@features/lab-auth';

export function GET(request: NextRequest) {
  return handleCallback(request, AUTH_ROUTE_OPTIONS);
}
