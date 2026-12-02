import type { HAVRUTA_MODES, HAVRUTA_ROLES, HAVRUTA_VERDICTS } from '@features/havruta/config/havruta';

export type HavrutaRole = (typeof HAVRUTA_ROLES)[number];
export type HavrutaMode = (typeof HAVRUTA_MODES)[number];
export type HavrutaVerdict = (typeof HAVRUTA_VERDICTS)[number];

export interface HavrutaMessage {
  role: HavrutaRole;
  text: string;
}

export interface HavrutaRequest {
  questionId: string;
  mode: HavrutaMode;
  messages: HavrutaMessage[];
}
