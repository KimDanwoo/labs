import type { ChatRole } from '@shared/config/chat';

export interface ChatMessage {
  role: ChatRole;
  text: string;
}

export function appendPartnerText<T extends ChatMessage>(messages: T[], text: string): ChatMessage[] {
  const last = messages.at(-1);
  const isPartnerTurn = last?.role === 'partner';
  if (!isPartnerTurn) return [...messages, { role: 'partner', text }];
  return [...messages.slice(0, -1), { role: 'partner', text: last.text + text }];
}

export function withoutEmptyMessages<T extends ChatMessage>(messages: T[]): T[] {
  return messages.filter((message) => message.text.trim().length > 0);
}

export function isPartnerTurnOpen(messages: readonly ChatMessage[]): boolean {
  return messages.at(-1)?.role === 'partner';
}

const NO_INDEX = -1;

export function streamingMessageIndex(messages: readonly ChatMessage[], isStreaming: boolean): number {
  const isPartnerTyping = isStreaming && isPartnerTurnOpen(messages);
  return isPartnerTyping ? messages.length - 1 : NO_INDEX;
}
