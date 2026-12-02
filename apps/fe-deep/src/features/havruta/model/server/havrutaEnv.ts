import { z } from 'zod';

import { HAVRUTA_DEFAULT_BIN } from '@features/havruta/config/havruta';

const havrutaEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  HAVRUTA_ENABLED: z.enum(['true', 'false']).default('false'),
  CLAUDE_BIN: z.string().min(1).default(HAVRUTA_DEFAULT_BIN),
});

export interface HavrutaEnv {
  isEnabled: boolean;
  claudeBin: string;
}

const DISABLED_ENV: HavrutaEnv = { isEnabled: false, claudeBin: HAVRUTA_DEFAULT_BIN };

export function readHavrutaEnv(): HavrutaEnv {
  const parsed = havrutaEnvSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    HAVRUTA_ENABLED: process.env.HAVRUTA_ENABLED,
    CLAUDE_BIN: process.env.CLAUDE_BIN,
  });
  if (!parsed.success) return DISABLED_ENV;
  const isProduction = parsed.data.NODE_ENV === 'production';
  const isTurnedOn = parsed.data.HAVRUTA_ENABLED === 'true';
  return { isEnabled: isTurnedOn && !isProduction, claudeBin: parsed.data.CLAUDE_BIN };
}
