import { HANGUL, JOSA_FORM, SPOKEN_FINAL } from '@views/gostop/config/josa';
import type { FinalSound, Josa } from '@views/gostop/model/types/copy';

function hangulFinal(code: number): FinalSound {
  const final = (code - HANGUL.first) % HANGUL.finals;
  if (final === 0) return 'none';
  return final === HANGUL.rieul ? 'rieul' : 'other';
}

export function finalSoundOf(word: string): FinalSound {
  const last = word.trim().slice(-1).toUpperCase();
  const code = last.charCodeAt(0);
  const isHangul = code >= HANGUL.first && code <= HANGUL.last;
  if (isHangul) return hangulFinal(code);
  return SPOKEN_FINAL[last] ?? 'none';
}

export const hasFinalConsonant = (word: string): boolean => finalSoundOf(word) !== 'none';

export const josaOf = (word: string, josa: Josa): string => josa[JOSA_FORM[finalSoundOf(word)]];

export const withJosa = (word: string, josa: Josa): string => `${word}${josaOf(word, josa)}`;
