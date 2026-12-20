const FALLBACK_NICKNAME = '카카오 사용자';
const NICKNAME_KEYS = ['name', 'preferred_username', 'full_name', 'user_name'] as const;

function isFilledText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function readNickname(metadata: unknown): string {
  const isRecord = typeof metadata === 'object' && metadata !== null;
  if (!isRecord) return FALLBACK_NICKNAME;
  const record = metadata as Record<string, unknown>;
  const nickname = NICKNAME_KEYS.map((key) => record[key]).find(isFilledText);
  return nickname?.trim() ?? FALLBACK_NICKNAME;
}
