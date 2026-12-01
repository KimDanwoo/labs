import { SOURCE_PROTOCOL } from '@entities/question/model/constants/learn';
import type { LearnContent } from '@entities/question/model/types/learn';

type UnknownRecord = Record<string, unknown>;

const TEXT_FIELDS = ['guess', 'summary', 'why', 'analogy'] as const;
const LIST_FIELDS = ['steps', 'myths', 'checks', 'sources'] as const;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHttpsUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  if (!URL.canParse(value)) return false;
  return new URL(value).protocol === SOURCE_PROTOCOL;
}

export function isLearnQuestionIds(value: unknown): value is { question_ids: string[] } {
  if (!isRecord(value)) return false;
  const ids = value.question_ids;
  return Array.isArray(ids) && ids.every((id) => typeof id === 'string');
}

export function isLearnContentFor(value: unknown, questionId: string): value is LearnContent {
  if (!isRecord(value)) return false;
  if (value.question_id !== questionId) return false;
  const hasTexts = TEXT_FIELDS.every((field) => typeof value[field] === 'string');
  const hasLists = LIST_FIELDS.every((field) => Array.isArray(value[field]));
  if (!hasTexts) return false;
  if (!hasLists) return false;
  const { sources } = value;
  return Array.isArray(sources) && sources.every(isHttpsUrl);
}
