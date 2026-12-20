import { parseBookmarks } from '@entities/bookmark';
import { parseCustomSets } from '@entities/custom-set';
import { PROGRESS_STORE_VERSION, parseProgressStore, type ProgressStore } from '@entities/progress';

import type { AccountData } from '@features/account-sync/model/types/sync';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function toProgress(records: unknown[], activity: unknown[]): ProgressStore {
  const questions = Object.fromEntries(records.filter(isRecord).map((record) => [String(record.question_id), record]));
  const days: Record<string, string[]> = {};
  for (const entry of activity.filter(isRecord)) {
    const day = String(entry.day);
    days[day] = [...(days[day] ?? []), String(entry.question_id)];
  }
  const raw = JSON.stringify({ version: PROGRESS_STORE_VERSION, questions, activity: days });
  return parseProgressStore(raw).store;
}

export function parseAccountData(value: unknown): AccountData | null {
  if (!isRecord(value)) return null;
  const generation = value.generation;
  const isValidGeneration = typeof generation === 'number' && Number.isInteger(generation) && generation >= 0;
  if (!isValidGeneration) return null;
  return {
    generation,
    progress: toProgress(list(value.records), list(value.activity)),
    bookmarks: parseBookmarks(JSON.stringify(list(value.bookmarks))),
    sets: parseCustomSets(JSON.stringify({ version: 1, sets: list(value.sets) })),
  };
}
