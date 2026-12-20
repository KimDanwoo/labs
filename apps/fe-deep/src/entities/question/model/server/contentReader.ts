import { parse } from 'yaml';

export type UnknownRecord = Record<string, unknown>;

interface RecordShape {
  required: readonly string[];
  optional?: readonly string[];
}

interface CountRange {
  min: number;
  max?: number;
}

const NO_MINIMUM: CountRange = { min: 0 };

export function fail(source: string, message: string): never {
  throw new Error(`${source}: ${message}`);
}

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function childSource(source: string, key: string): string {
  const hasPath = source.includes(' ');
  return hasPath ? `${source}.${key}` : `${source} ${key}`;
}

export function itemSource(source: string, index: number): string {
  return `${source}[${index}]`;
}

export function parseYaml(raw: string, source: string): unknown {
  try {
    return parse(raw);
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    return fail(source, `YAML 문법 오류 — ${reason}`);
  }
}

export function hasKey(record: UnknownRecord, key: string): boolean {
  return Object.hasOwn(record, key);
}

export function readRecord(value: unknown, source: string, shape: RecordShape): UnknownRecord {
  if (!isRecord(value)) return fail(source, '객체여야 한다.');
  const allowed = new Set([...shape.required, ...(shape.optional ?? [])]);
  const unknownKeys = Object.keys(value).filter((key) => !allowed.has(key));
  if (unknownKeys.length > 0) fail(source, `알 수 없는 키 ${unknownKeys.join(', ')}`);
  const missingKeys = shape.required.filter((key) => !hasKey(value, key));
  if (missingKeys.length > 0) fail(source, `필수 키 ${missingKeys.join(', ')}가 없다.`);
  return value;
}

function assertCount(length: number, source: string, range: CountRange): void {
  const isTooFew = length < range.min;
  const isTooMany = range.max !== undefined && length > range.max;
  if (isTooFew) fail(source, `항목이 ${range.min}개 이상이어야 한다.`);
  if (isTooMany) fail(source, `항목이 ${range.max}개 이하여야 한다.`);
}

export function readList(value: unknown, source: string, range: CountRange = NO_MINIMUM): unknown[] {
  if (!Array.isArray(value)) return fail(source, '목록이어야 한다.');
  assertCount(value.length, source, range);
  return value;
}

export function toText(value: unknown, source: string): string {
  const isFilledText = typeof value === 'string' && value.trim().length > 0;
  if (!isFilledText) return fail(source, '비어 있지 않은 문자열이어야 한다.');
  return value;
}

export function readText(record: UnknownRecord, key: string, source: string): string {
  return toText(record[key], childSource(source, key));
}

export function readTextList(record: UnknownRecord, key: string, source: string, range?: CountRange): string[] {
  const listSource = childSource(source, key);
  return readList(record[key], listSource, range).map((item, index) => toText(item, itemSource(listSource, index)));
}

export function readRawLines(record: UnknownRecord, key: string, source: string): string[] {
  const listSource = childSource(source, key);
  return readList(record[key], listSource, { min: 1 }).map((line, index) => {
    if (typeof line !== 'string') return fail(itemSource(listSource, index), '문자열이어야 한다.');
    return line;
  });
}

export function readBooleanValue(record: UnknownRecord, key: string, source: string): boolean {
  const value = record[key];
  if (typeof value !== 'boolean') return fail(childSource(source, key), 'true 또는 false여야 한다.');
  return value;
}

export function readChoice<T extends string>(
  record: UnknownRecord,
  key: string,
  source: string,
  choices: readonly T[],
): T {
  const value = record[key];
  const choice = choices.find((candidate) => candidate === value);
  if (!choice) return fail(childSource(source, key), `${choices.join(', ')} 중 하나여야 한다.`);
  return choice;
}

export function readNumberIn(record: UnknownRecord, key: string, source: string, range: Required<CountRange>): number {
  const value = record[key];
  const isFiniteNumber = typeof value === 'number' && Number.isFinite(value);
  if (!isFiniteNumber) return fail(childSource(source, key), '숫자여야 한다.');
  const isOutOfRange = value < range.min || value > range.max;
  if (isOutOfRange) fail(childSource(source, key), `${range.min} 이상 ${range.max} 이하여야 한다.`);
  return value;
}

export function readIntegerIn(record: UnknownRecord, key: string, source: string, range: Required<CountRange>): number {
  const value = readNumberIn(record, key, source, range);
  if (!Number.isInteger(value)) fail(childSource(source, key), '정수여야 한다.');
  return value;
}

export function assertUniqueTexts(values: string[], source: string): void {
  const normalized = values.map((value) => value.trim());
  const duplicate = normalized.find((value, index) => normalized.indexOf(value) !== index);
  if (duplicate !== undefined) fail(source, `'${duplicate}'가 중복된다.`);
}
