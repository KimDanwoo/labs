import type { HavrutaMessage } from '@features/havruta/model/types/havruta';

export function appendPartnerText(messages: HavrutaMessage[], text: string): HavrutaMessage[] {
  const last = messages.at(-1);
  const isPartnerTurn = last?.role === 'partner';
  if (!isPartnerTurn) return [...messages, { role: 'partner', text }];
  return [...messages.slice(0, -1), { role: 'partner', text: last.text + text }];
}

export function havrutaErrorMessage(caught: unknown): string {
  return caught instanceof Error ? caught.message : '하브루타 대화 중 문제가 생겼어요.';
}

export function withoutEmptyMessages(messages: HavrutaMessage[]): HavrutaMessage[] {
  return messages.filter((message) => message.text.trim().length > 0);
}
