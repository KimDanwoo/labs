import { readTextStream } from '@shared/lib/readTextStream';

import { HAVRUTA_API_PATH } from '@features/havruta/config/havruta';
import type { HavrutaRequest } from '@features/havruta/model/types/havruta';

export async function getHavrutaAvailability(): Promise<boolean> {
  const response = await fetch(HAVRUTA_API_PATH, { cache: 'no-store' });
  return response.ok;
}

export async function streamHavrutaReply(
  request: HavrutaRequest,
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<void> {
  const response = await fetch(HAVRUTA_API_PATH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok) throw new Error(`하브루타 짝을 부르지 못했어요 (${response.status}).`);
  if (!response.body) throw new Error('하브루타 응답을 읽을 수 없어요.');
  await readTextStream(response.body, onText);
}
