import type { NextRequest } from 'next/server';

import { handleDeleteAccount } from '@repo/supabase/routes';

import { AUTH_ROUTE_OPTIONS } from '@features/lab-auth';

export function POST(request: NextRequest) {
  return handleDeleteAccount(request, AUTH_ROUTE_OPTIONS);
}
