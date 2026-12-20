import { addDays, localDateKey } from '@entities/progress/lib/progressDates';
import { KNOWN_STATE, RECHECK_INTERVAL_DAYS, RECHECK_LONGEST_DAYS } from '@entities/progress/model/constants/constants';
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

function recheckIntervalDays(recheckCount: number): number {
  return RECHECK_INTERVAL_DAYS[recheckCount] ?? RECHECK_LONGEST_DAYS;
}

function knownSchedule(
  existing: QuestionRecord | undefined,
  today: string,
): Pick<QuestionRecord, 'recheck_count' | 'next_check'> {
  const state = knownState(existing, today);
  if (state === KNOWN_STATE.recheck) {
    const recheckCount = (existing?.recheck_count ?? 0) + 1;
    return { recheck_count: recheckCount, next_check: addDays(today, recheckIntervalDays(recheckCount)) };
  }
  if (state === KNOWN_STATE.known) {
    return {
      recheck_count: existing?.recheck_count ?? 0,
      next_check: existing?.next_check ?? addDays(today, recheckIntervalDays(0)),
    };
  }
  return { recheck_count: 0, next_check: addDays(today, recheckIntervalDays(0)) };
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
