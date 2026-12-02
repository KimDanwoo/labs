import { HAVRUTA_MAX_MESSAGES } from '@features/havruta/config/havruta';
import type { HavrutaMessage } from '@features/havruta/model/types/havruta';

const NEXT_EXCHANGE_SIZE = 2;

export function hasLearnerMessage(messages: HavrutaMessage[]): boolean {
  return messages.some((message) => message.role === 'learner');
}

export function isConversationFull(messages: HavrutaMessage[]): boolean {
  return messages.length + NEXT_EXCHANGE_SIZE > HAVRUTA_MAX_MESSAGES;
}

export function lastPartnerText(messages: HavrutaMessage[]): string {
  return [...messages].reverse().find((message) => message.role === 'partner')?.text ?? '';
}
