import { handleAskAiReply, handleAskAiStatus } from '@features/ask-ai/index.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export function GET(request: Request) {
  return handleAskAiStatus(request);
}

export function POST(request: Request) {
  return handleAskAiReply(request);
}
