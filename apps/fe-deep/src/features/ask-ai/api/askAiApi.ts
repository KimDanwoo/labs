import { readTextStream } from '@shared/lib/readTextStream';

import { ASK_AI_API_PATH } from '@features/ask-ai/config/askAi';
import type { AskAiRequest } from '@features/ask-ai/model/types/askAi';

export async function getAskAiAvailability(): Promise<boolean> {
  const response = await fetch(ASK_AI_API_PATH, { cache: 'no-store' });
  return response.ok;
}

export async function streamAskAiReply(
  request: AskAiRequest,
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<void> {
  const response = await fetch(ASK_AI_API_PATH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok) throw new Error(`AI를 부르지 못했어요 (${response.status}).`);
  if (!response.body) throw new Error('AI 응답을 읽을 수 없어요.');
  await readTextStream(response.body, onText);
}
