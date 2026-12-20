import { localDateKey, reviewedDateKey } from '@entities/progress/lib/progressDates';
import { PROGRESS_STORE_VERSION } from '@entities/progress/model/constants/constants';
import type {
  ProgressStore,
  QuestionRecord,
  QuestionRecords,
  StudyActivity,
} from '@entities/progress/model/types/types';

export interface ParsedProgressStore {
  store: ProgressStore;
  isRepaired: boolean;
}

type UnknownRecord = Record<string, unknown>;

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function emptyProgressStore(): ProgressStore {
  return { version: PROGRESS_STORE_VERSION, questions: {}, activity: {} };
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!DATE_KEY.test(value)) return false;
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);
  return localDateKey(new Date(year, month - 1, day)) === value;
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function unknownRecord(questionId: string, lastReviewed: string): QuestionRecord {
  return { question_id: questionId, is_known: false, recheck_count: 0, next_check: null, last_reviewed: lastReviewed };
}

function toQuestionRecord(questionId: string, entry: unknown): QuestionRecord | null {
  if (!isRecord(entry)) return null;
  const { is_known: isKnown, recheck_count: recheckCount, next_check: nextCheck, last_reviewed: lastReviewed } = entry;
  if (!isTimestamp(lastReviewed)) return null;
  const hasValidSchedule = isKnown === true && isCount(recheckCount) && isDateKey(nextCheck);
  if (!hasValidSchedule) return unknownRecord(questionId, lastReviewed);
  return {
    question_id: questionId,
    is_known: true,
    recheck_count: recheckCount,
    next_check: nextCheck,
    last_reviewed: lastReviewed,
  };
}

function toQuestionIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is string => typeof item === 'string'))];
}

function parseQuestions(value: unknown): QuestionRecords {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([questionId, entry]) => {
      const record = toQuestionRecord(questionId, entry);
      return record ? [[questionId, record]] : [];
    }),
  );
}

function parseActivity(value: unknown): StudyActivity {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([day, ids]) => {
      const questionIds = toQuestionIds(ids);
      const isKept = isDateKey(day) && questionIds.length > 0;
      return isKept ? [[day, questionIds]] : [];
    }),
  );
}

export function parseProgressStore(raw: string): ParsedProgressStore {
  const parsed = parseJson(raw);
  if (!isRecord(parsed)) return { store: emptyProgressStore(), isRepaired: true };
  const store: ProgressStore = {
    version: PROGRESS_STORE_VERSION,
    questions: parseQuestions(parsed.questions),
    activity: parseActivity(parsed.activity),
  };
  return { store, isRepaired: JSON.stringify(store) !== JSON.stringify(parsed) };
}

function legacyReviewDay(entry: UnknownRecord): string | null {
  if (!isTimestamp(entry.last_reviewed)) return null;
  const day = reviewedDateKey(entry.last_reviewed);
  return isDateKey(day) ? day : null;
}

export function migrateLegacyProgress(raw: string | null): ProgressStore {
  const parsed = raw ? parseJson(raw) : null;
  if (!isRecord(parsed)) return emptyProgressStore();
  const questions: QuestionRecords = {};
  const activity: StudyActivity = {};
  for (const [questionId, entry] of Object.entries(parsed)) {
    const day = isRecord(entry) ? legacyReviewDay(entry) : null;
    const isUsable = isRecord(entry) && day !== null;
    if (!isUsable) continue;
    questions[questionId] = unknownRecord(questionId, String(entry.last_reviewed));
    activity[day] = [...(activity[day] ?? []), questionId];
  }
  return { version: PROGRESS_STORE_VERSION, questions, activity };
}
