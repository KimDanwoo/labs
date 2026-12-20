import type { KNOWN_STATE } from '@entities/progress/model/constants/constants';

export type KnownState = (typeof KNOWN_STATE)[keyof typeof KNOWN_STATE];

export interface QuestionRecord {
  question_id: string;
  is_known: boolean;
  recheck_count: number;
  next_check: string | null;
  last_reviewed: string;
}

export type QuestionRecords = Record<string, QuestionRecord>;

export type StudyActivity = Record<string, string[]>;

export interface ProgressStore {
  version: number;
  questions: QuestionRecords;
  activity: StudyActivity;
}
