import { addDays, localDateKey } from '@entities/progress/lib/progressDates';
import { KNOWN_STATE, RECHECK_DAYS } from '@entities/progress/model/constants/constants';
import type { KnownState, QuestionRecord } from '@entities/progress/model/types/types';

function isRecheckDue(record: QuestionRecord, today: string): boolean {
  const nextCheck = record.next_check;
  if (nextCheck === null) return false;
  return nextCheck <= today;
}

export function knownState(record: QuestionRecord | undefined, today: string): KnownState {
  if (!record) return KNOWN_STATE.unseen;
  if (!record.is_known) return KNOWN_STATE.unknown;
  return isRecheckDue(record, today) ? KNOWN_STATE.recheck : KNOWN_STATE.known;
}

export function isStudyTarget(record: QuestionRecord | undefined, today: string): boolean {
  return knownState(record, today) !== KNOWN_STATE.known;
}

function knownSchedule(
  existing: QuestionRecord | undefined,
  today: string,
): Pick<QuestionRecord, 'recheck_count' | 'next_check'> {
  const state = knownState(existing, today);
  if (state === KNOWN_STATE.recheck) {
    return { recheck_count: (existing?.recheck_count ?? 0) + 1, next_check: addDays(today, RECHECK_DAYS.repeat) };
  }
  if (state === KNOWN_STATE.known) {
    return {
      recheck_count: existing?.recheck_count ?? 0,
      next_check: existing?.next_check ?? addDays(today, RECHECK_DAYS.first),
    };
  }
  return { recheck_count: 0, next_check: addDays(today, RECHECK_DAYS.first) };
}

export function reviewRecord(
  existing: QuestionRecord | undefined,
  questionId: string,
  isKnown: boolean,
  now: Date,
): QuestionRecord {
  const today = localDateKey(now);
  const schedule = isKnown ? knownSchedule(existing, today) : { recheck_count: 0, next_check: null };
  return { question_id: questionId, is_known: isKnown, ...schedule, last_reviewed: now.toISOString() };
}
