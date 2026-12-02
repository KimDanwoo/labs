import { z } from 'zod';

import { LOCAL_AI_DEFAULT_BIN } from '@shared/config/localAi';

const localAiEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  HAVRUTA_ENABLED: z.enum(['true', 'false']).default('false'),
  CLAUDE_BIN: z.string().min(1).default(LOCAL_AI_DEFAULT_BIN),
});

export interface LocalAiEnv {
  isEnabled: boolean;
  claudeBin: string;
}

const DISABLED_ENV: LocalAiEnv = { isEnabled: false, claudeBin: LOCAL_AI_DEFAULT_BIN };

export function readLocalAiEnv(): LocalAiEnv {
  const parsed = localAiEnvSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    HAVRUTA_ENABLED: process.env.HAVRUTA_ENABLED,
    CLAUDE_BIN: process.env.CLAUDE_BIN,
  });
  if (!parsed.success) return DISABLED_ENV;
  const isProduction = parsed.data.NODE_ENV === 'production';
  const isTurnedOn = parsed.data.HAVRUTA_ENABLED === 'true';
  return { isEnabled: isTurnedOn && !isProduction, claudeBin: parsed.data.CLAUDE_BIN };
}
