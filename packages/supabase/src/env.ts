import { z } from 'zod';

const optionalText = z
  .string()
  .optional()
  .transform((value) => (value === '' ? undefined : value));

const supabaseEnvSchema = z.object({
  url: z.url(),
  publishableKey: z.string().min(1),
  cookieDomain: optionalText.pipe(z.string().startsWith('.').optional()),
});

export type SupabaseEnv = z.infer<typeof supabaseEnvSchema>;

export interface SupabaseEnvSource {
  url: string | undefined;
  publishableKey: string | undefined;
  cookieDomain: string | undefined;
}

export function parseSupabaseEnv(source: SupabaseEnvSource): SupabaseEnv | null {
  const parsed = supabaseEnvSchema.safeParse(source);
  return parsed.success ? parsed.data : null;
}

export function readSupabaseEnv(): SupabaseEnv | null {
  return parseSupabaseEnv({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    cookieDomain: process.env.NEXT_PUBLIC_AUTH_COOKIE_DOMAIN,
  });
}

export function requireSupabaseEnv(): SupabaseEnv {
  const env = readSupabaseEnv();
  if (!env) throw new Error('Supabase 환경변수가 없거나 형식이 맞지 않습니다.');
  return env;
}
