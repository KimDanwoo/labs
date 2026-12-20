import type { NextRequest } from 'next/server';

import { handleLogout } from '@repo/supabase/routes';

export function POST(request: NextRequest) {
  return handleLogout(request);
}
