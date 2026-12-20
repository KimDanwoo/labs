import type { ChatRole } from '@shared/config/chat';
import type { ChatMessage } from '@shared/lib/chatMessages';

import type { HAVRUTA_MODES, HAVRUTA_VERDICTS } from '@features/havruta/config/havruta';

export type HavrutaRole = ChatRole;
export type HavrutaMode = (typeof HAVRUTA_MODES)[number];
export type HavrutaVerdict = (typeof HAVRUTA_VERDICTS)[number];

export type HavrutaMessage = ChatMessage;

export interface HavrutaRequest {
  questionId: string;
  mode: HavrutaMode;
  messages: HavrutaMessage[];
}
