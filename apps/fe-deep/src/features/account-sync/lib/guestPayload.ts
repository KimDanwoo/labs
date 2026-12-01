import type { CustomSet } from '@entities/custom-set';
import type { ProgressStore } from '@entities/progress';

import { SET_QUESTION_LIMIT } from '@features/account-sync/config/sync';
import type { GuestSummary, ImportPayload } from '@features/account-sync/model/types/sync';

export interface GuestData {
  progress: ProgressStore;
  bookmarks: string[];
  sets: CustomSet[];
}

export function buildImportPayload({ progress, bookmarks, sets }: GuestData): ImportPayload {
  return {
    records: Object.values(progress.questions),
    activity: Object.entries(progress.activity).flatMap(([day, questionIds]) =>
      questionIds.map((questionId) => ({ day, question_id: questionId })),
    ),
    bookmarks,
    sets: sets.map((set) => ({ name: set.name, question_ids: set.question_ids.slice(0, SET_QUESTION_LIMIT) })),
  };
}

export function summarizeGuest({ progress, bookmarks, sets }: GuestData): GuestSummary {
  return { records: Object.keys(progress.questions).length, bookmarks: bookmarks.length, sets: sets.length };
}

export function hasGuestData(guest: GuestData): boolean {
  const summary = summarizeGuest(guest);
  const hasActivity = Object.keys(guest.progress.activity).length > 0;
  return summary.records + summary.bookmarks + summary.sets > 0 || hasActivity;
}
