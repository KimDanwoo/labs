import { z } from 'zod';

import {
  HAVRUTA_MAX_MESSAGES,
  HAVRUTA_MESSAGE_MAX_LENGTH,
  HAVRUTA_MODES,
  HAVRUTA_QUESTION_ID_PATTERN,
  HAVRUTA_ROLES,
} from '@features/havruta/config/havruta';
import type { HavrutaRequest } from '@features/havruta/model/types/havruta';

const havrutaMessageSchema = z.object({
  role: z.enum(HAVRUTA_ROLES),
  text: z.string().trim().min(1).max(HAVRUTA_MESSAGE_MAX_LENGTH),
});

const havrutaRequestSchema = z.object({
  questionId: z.string().regex(HAVRUTA_QUESTION_ID_PATTERN),
  mode: z.enum(HAVRUTA_MODES),
  messages: z.array(havrutaMessageSchema).max(HAVRUTA_MAX_MESSAGES),
});

export function parseHavrutaRequest(value: unknown): HavrutaRequest | null {
  const parsed = havrutaRequestSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
