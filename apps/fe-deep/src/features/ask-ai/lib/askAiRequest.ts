import { z } from 'zod';

import {
  ASK_AI_MAX_MESSAGES,
  ASK_AI_MESSAGE_MAX_LENGTH,
  ASK_AI_MODES,
  ASK_AI_PARTNER_MESSAGE_MAX_LENGTH,
  ASK_AI_QUESTION_ID_PATTERN,
} from '@features/ask-ai/config/askAi';
import type { AskAiRequest } from '@features/ask-ai/model/types/askAi';

const learnerMessageSchema = z.object({
  role: z.literal('learner'),
  text: z.string().trim().min(1).max(ASK_AI_MESSAGE_MAX_LENGTH),
});

const partnerMessageSchema = z.object({
  role: z.literal('partner'),
  text: z.string().trim().min(1).max(ASK_AI_PARTNER_MESSAGE_MAX_LENGTH),
});

const askAiRequestSchema = z.object({
  questionId: z.string().regex(ASK_AI_QUESTION_ID_PATTERN),
  mode: z.enum(ASK_AI_MODES),
  messages: z
    .array(z.discriminatedUnion('role', [learnerMessageSchema, partnerMessageSchema]))
    .min(1)
    .max(ASK_AI_MAX_MESSAGES)
    .refine((messages) => messages.at(-1)?.role === 'learner'),
});

export function parseAskAiRequest(value: unknown): AskAiRequest | null {
  const parsed = askAiRequestSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
