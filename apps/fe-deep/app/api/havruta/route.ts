import { handleHavrutaReply, handleHavrutaStatus } from '@features/havruta/index.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export function GET(request: Request) {
  return handleHavrutaStatus(request);
}

export function POST(request: Request) {
  return handleHavrutaReply(request);
}
