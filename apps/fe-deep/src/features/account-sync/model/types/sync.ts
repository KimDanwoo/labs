import type { CustomSet } from '@entities/custom-set';
import type { ProgressStore } from '@entities/progress';

export interface AccountData {
  generation: number;
  progress: ProgressStore;
  bookmarks: string[];
  sets: CustomSet[];
}

export interface ImportPayload {
  records: {
    question_id: string;
    is_known: boolean;
    recheck_count: number;
    next_check: string | null;
    last_reviewed: string;
  }[];
  activity: { day: string; question_id: string }[];
  bookmarks: string[];
  sets: { name: string; question_ids: string[] }[];
}

export interface GuestSummary {
  records: number;
  bookmarks: number;
  sets: number;
}

export type OpFailure = 'retry' | 'drop' | 'stale';
