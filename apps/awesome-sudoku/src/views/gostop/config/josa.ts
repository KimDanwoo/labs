import type { FinalSound, JosaForm } from '@views/gostop/model/types/copy';

export const HANGUL = {
  first: 0xac00,
  last: 0xd7a3,
  finals: 28,
  rieul: 8,
} as const;

export const JOSA = {
  SUBJECT: { coda: '이', open: '가', rieul: '이' },
  TOPIC: { coda: '은', open: '는', rieul: '은' },
  OBJECT: { coda: '을', open: '를', rieul: '을' },
  WITH: { coda: '과', open: '와', rieul: '과' },
  DIRECTION: { coda: '으로', open: '로', rieul: '로' },
  COPULA: { coda: '이에요', open: '예요', rieul: '이에요' },
} as const;

export const JOSA_FORM: Record<FinalSound, JosaForm> = {
  none: 'open',
  rieul: 'rieul',
  other: 'coda',
};

export const SPOKEN_FINAL: Readonly<Record<string, FinalSound>> = {
  L: 'rieul',
  R: 'rieul',
  M: 'other',
  N: 'other',
  '0': 'other',
  '1': 'rieul',
  '3': 'other',
  '6': 'other',
  '7': 'rieul',
  '8': 'rieul',
};
