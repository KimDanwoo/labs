import { HAVRUTA_VERDICT_PREFIX, HAVRUTA_VERDICTS } from '@features/havruta/config/havruta';
import type { HavrutaVerdict } from '@features/havruta/model/types/havruta';

export function readHavrutaVerdict(text: string): HavrutaVerdict | null {
  const verdictLine = text
    .split('\n')
    .map((line) => line.replaceAll('*', '').trim())
    .reverse()
    .find((line) => line.startsWith(HAVRUTA_VERDICT_PREFIX));
  const value = verdictLine?.slice(HAVRUTA_VERDICT_PREFIX.length).trim();
  return HAVRUTA_VERDICTS.find((verdict) => verdict === value) ?? null;
}

export function stripHavrutaVerdict(text: string): string {
  return text
    .split('\n')
    .filter((line) => !line.replaceAll('*', '').trim().startsWith(HAVRUTA_VERDICT_PREFIX))
    .join('\n')
    .trim();
}
