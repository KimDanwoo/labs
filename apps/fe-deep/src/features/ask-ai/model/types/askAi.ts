import type { ChatMessage } from '@shared/lib/chatMessages';

import type { ASK_AI_MODES } from '@features/ask-ai/config/askAi';

export type AskAiMode = (typeof ASK_AI_MODES)[number];

export interface AskAiRequest {
  questionId: string;
  mode: AskAiMode;
  messages: ChatMessage[];
}
