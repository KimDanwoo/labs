'use client';

import { knownState, reviewRecord } from '@entities/progress/lib/knownRules';
import { localDateKey } from '@entities/progress/lib/progressDates';
import { KNOWN_STATE, STREAK_LOOKBACK_DAYS } from '@entities/progress/model/constants/constants';
import { getProgressStore, saveProgressStore } from '@entities/progress/model/services/progressStorage';
import type { KnownState, QuestionRecord, QuestionRecords, StudyActivity } from '@entities/progress/model/types/types';
import { ACCOUNT_OP } from '@shared/config/accountOps';
import { enqueueAccountOp } from '@shared/lib/accountOutbox';
import { emitDataChanged } from '@shared/lib/accountScope';

export interface KnownSummary {
  known: number;
  unknown: number;
  unseen: number;
  recheck: number;
}

export function getLocalProgress(): QuestionRecords {
  return getProgressStore().questions;
}

export function getQuestionRecord(questionId: string): QuestionRecord | null {
  return getLocalProgress()[questionId] ?? null;
}

export function getStudyHeatmap(activity: StudyActivity = getProgressStore().activity): Record<string, number> {
  return Object.fromEntries(Object.entries(activity).map(([day, questionIds]) => [day, questionIds.length]));
}

export function getCurrentStreak(heatmap: Record<string, number> = getStudyHeatmap()): number {
  const day = new Date();
  let streak = 0;
  for (let offset = 0; offset < STREAK_LOOKBACK_DAYS; offset++) {
    if (offset > 0) day.setDate(day.getDate() - 1);
    const hasStudied = Boolean(heatmap[localDateKey(day)]);
    const isTodayWithoutStudy = offset === 0 && !hasStudied;
    if (isTodayWithoutStudy) continue;
    if (!hasStudied) break;
    streak++;
  }
  return streak;
}

function withActivity(activity: StudyActivity, day: string, questionId: string): StudyActivity {
  const studied = activity[day] ?? [];
  if (studied.includes(questionId)) return activity;
  return { ...activity, [day]: [...studied, questionId] };
}

export function recordReview(questionId: string, isKnown: boolean, now: Date = new Date()): QuestionRecord {
  const store = getProgressStore();
  const record = reviewRecord(store.questions[questionId], questionId, isKnown, now);
  const day = localDateKey(now);
  enqueueAccountOp(ACCOUNT_OP.record, { record, day });
  saveProgressStore({
    ...store,
    questions: { ...store.questions, [questionId]: record },
    activity: withActivity(store.activity, day, questionId),
  });
  emitDataChanged();
  return record;
}

export function filterByKnownStates<T extends { id: string }>(
  questions: T[],
  states: readonly KnownState[],
  now: Date = new Date(),
): T[] {
  const records = getLocalProgress();
  const today = localDateKey(now);
  return questions.filter((question) => states.includes(knownState(records[question.id], today)));
}

export function getKnownState(record: QuestionRecord | undefined, now: Date = new Date()): KnownState {
  return knownState(record, localDateKey(now));
}

export function summarizeKnown(questionIds: string[], records: QuestionRecords, now: Date = new Date()): KnownSummary {
  const today = localDateKey(now);
  const summary: KnownSummary = { known: 0, unknown: 0, unseen: 0, recheck: 0 };
  for (const questionId of questionIds) {
    const state = knownState(records[questionId], today);
    const isRecheck = state === KNOWN_STATE.recheck;
    if (isRecheck) summary.recheck++;
    const bucket = isRecheck ? KNOWN_STATE.known : state;
    summary[bucket]++;
  }
  return summary;
}
