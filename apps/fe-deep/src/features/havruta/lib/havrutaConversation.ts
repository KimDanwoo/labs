import { HAVRUTA_MAX_MESSAGES } from '@features/havruta/config/havruta';
import type { HavrutaMessage } from '@features/havruta/model/types/havruta';

const NO_INDEX = -1;
const NEXT_EXCHANGE_SIZE = 2;

export function isPartnerTurnOpen(messages: HavrutaMessage[]): boolean {
  return messages.at(-1)?.role === 'partner';
}

export function streamingMessageIndex(messages: HavrutaMessage[], isChatStreaming: boolean): number {
  const isPartnerTyping = isChatStreaming && isPartnerTurnOpen(messages);
  return isPartnerTyping ? messages.length - 1 : NO_INDEX;
}

export function hasLearnerMessage(messages: HavrutaMessage[]): boolean {
  return messages.some((message) => message.role === 'learner');
}

export function isConversationFull(messages: HavrutaMessage[]): boolean {
  return messages.length + NEXT_EXCHANGE_SIZE > HAVRUTA_MAX_MESSAGES;
}

export function lastPartnerText(messages: HavrutaMessage[]): string {
  return [...messages].reverse().find((message) => message.role === 'partner')?.text ?? '';
}
