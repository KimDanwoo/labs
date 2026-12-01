import { CUSTOM_SET_NAME_MAX_LENGTH } from '@entities/custom-set/model/constants/constants';
import type { CustomSet } from '@entities/custom-set/model/types/types';

type UnknownRecord = Record<string, unknown>;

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

export function normalizeSetName(name: string): string {
  return Array.from(name.trim()).slice(0, CUSTOM_SET_NAME_MAX_LENGTH).join('');
}

function toQuestionIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && id.length > 0))];
}

function toCustomSet(value: unknown): CustomSet | null {
  if (!isRecord(value)) return null;
  const { id, name, question_ids: questionIds, updated_at: updatedAt } = value;
  const hasIdentity = typeof id === 'string' && id.length > 0;
  const hasName = typeof name === 'string' && normalizeSetName(name).length > 0;
  if (!hasIdentity) return null;
  if (!hasName) return null;
  const ids = toQuestionIds(questionIds);
  if (ids.length === 0) return null;
  return {
    id,
    name: normalizeSetName(name),
    question_ids: ids,
    updated_at: typeof updatedAt === 'string' ? updatedAt : '',
  };
}

export function parseCustomSets(raw: string | null): CustomSet[] {
  const parsed = raw ? parseJson(raw) : null;
  const sets = isRecord(parsed) ? parsed.sets : null;
  if (!Array.isArray(sets)) return [];
  const seen = new Set<string>();
  return sets.flatMap((item) => {
    const set = toCustomSet(item);
    const isDuplicate = set !== null && seen.has(set.id);
    if (!set) return [];
    if (isDuplicate) return [];
    seen.add(set.id);
    return [set];
  });
}
