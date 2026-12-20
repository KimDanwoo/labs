import { HAVRUTA_MESSAGE_MAX_LENGTH } from '@features/havruta/config/havruta';
import type { HavrutaVerdict } from '@features/havruta/model/types/havruta';

export const HAVRUTA_STEPS = ['설명하기', '반문', '역할 바꾸기', '정리'] as const;

export const HAVRUTA_COMPOSER_ID = 'havruta-composer';
export const HAVRUTA_COMPOSER_HINT_ID = 'havruta-composer-hint';
export const HAVRUTA_SUMMARY_TITLE_ID = 'havruta-summary-title';
export const HAVRUTA_COMPOSER_ROWS = 2;

export type HavrutaVerdictTone = 'success' | 'warning' | 'secondary';

interface HavrutaVerdictCopy {
  label: string;
  tone: HavrutaVerdictTone;
}

export const HAVRUTA_VERDICT_COPY: Record<HavrutaVerdict, HavrutaVerdictCopy> = {
  충분: { label: '설명이 충분해요', tone: 'success' },
  '보충 필요': { label: '조금 더 보충해요', tone: 'warning' },
};

export const HAVRUTA_UNKNOWN_VERDICT_COPY: HavrutaVerdictCopy = { label: '판정 없음', tone: 'secondary' };

const LENGTH_WARNING_RATIO = 0.9;
export const HAVRUTA_LENGTH_WARNING = Math.floor(HAVRUTA_MESSAGE_MAX_LENGTH * LENGTH_WARNING_RATIO);
