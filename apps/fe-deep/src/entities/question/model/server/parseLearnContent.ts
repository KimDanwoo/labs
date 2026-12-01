import { MIN_ORDER_ITEMS, QUICK_CHECK_TYPES, SOURCE_PROTOCOL } from '@entities/question/model/constants/learn';
import {
  assertUniqueTexts,
  childSource,
  fail,
  hasKey,
  isRecord,
  itemSource,
  parseYaml,
  readBooleanValue,
  readChoice,
  readList,
  readRecord,
  readText,
  readTextList,
  type UnknownRecord,
} from '@entities/question/model/server/contentReader';
import { parseConceptViz } from '@entities/question/model/server/parseConceptViz';
import type { LearnContent, LearnMyth, LearnStep, QuickCheck } from '@entities/question/model/types/learn';

interface LearnFileMeta {
  source: string;
  questionId: string;
}

const LEARN_KEYS = {
  required: ['guess', 'summary', 'why', 'steps', 'analogy', 'myths', 'checks', 'sources'],
  optional: ['viz'],
};
const AT_LEAST_ONE = { min: 1 };

function readRecords<T>(
  record: UnknownRecord,
  key: string,
  source: string,
  toItem: (item: UnknownRecord, at: string) => T,
  keys: string[],
): T[] {
  const listSource = childSource(source, key);
  return readList(record[key], listSource, AT_LEAST_ONE).map((value, index) => {
    const at = itemSource(listSource, index);
    return toItem(readRecord(value, at, { required: keys }), at);
  });
}

function readSteps(record: UnknownRecord, source: string): LearnStep[] {
  return readRecords(
    record,
    'steps',
    source,
    (item, at) => ({ title: readText(item, 'title', at), description: readText(item, 'description', at) }),
    ['title', 'description'],
  );
}

function readMyths(record: UnknownRecord, source: string): LearnMyth[] {
  return readRecords(
    record,
    'myths',
    source,
    (item, at) => ({ wrong: readText(item, 'wrong', at), right: readText(item, 'right', at) }),
    ['wrong', 'right'],
  );
}

function readOrderCheck(value: unknown, source: string): QuickCheck {
  const item = readRecord(value, source, { required: ['type', 'prompt', 'items'] });
  const items = readTextList(item, 'items', source, { min: MIN_ORDER_ITEMS });
  assertUniqueTexts(items, childSource(source, 'items'));
  return { type: 'order', prompt: readText(item, 'prompt', source), items };
}

function readOxCheck(value: unknown, source: string): QuickCheck {
  const item = readRecord(value, source, { required: ['type', 'text', 'answer', 'why'] });
  return {
    type: 'ox',
    text: readText(item, 'text', source),
    answer: readBooleanValue(item, 'answer', source),
    why: readText(item, 'why', source),
  };
}

function readCheck(value: unknown, source: string): QuickCheck {
  if (!isRecord(value)) return fail(source, '객체여야 한다.');
  const type = readChoice(value, 'type', source, QUICK_CHECK_TYPES);
  return type === 'order' ? readOrderCheck(value, source) : readOxCheck(value, source);
}

function readChecks(record: UnknownRecord, source: string): QuickCheck[] {
  const checksSource = childSource(source, 'checks');
  return readList(record.checks, checksSource, AT_LEAST_ONE).map((value, index) =>
    readCheck(value, itemSource(checksSource, index)),
  );
}

function toSourceUrl(value: string, source: string): string {
  const url = URL.canParse(value) ? new URL(value) : fail(source, 'URL 형식이어야 한다.');
  const isHttps = url.protocol === SOURCE_PROTOCOL;
  const hasCredentials = url.username !== '' || url.password !== '';
  if (!isHttps) fail(source, 'https 주소여야 한다.');
  if (hasCredentials) fail(source, '사용자 이름이나 비밀번호가 들어간 주소는 쓸 수 없다.');
  return value;
}

function readSources(record: UnknownRecord, source: string): string[] {
  const sourcesSource = childSource(source, 'sources');
  return readTextList(record, 'sources', source, AT_LEAST_ONE).map((value, index) =>
    toSourceUrl(value, itemSource(sourcesSource, index)),
  );
}

export function parseLearnContent(raw: string, { source, questionId }: LearnFileMeta): LearnContent {
  const record = readRecord(parseYaml(raw, source), source, LEARN_KEYS);
  return {
    question_id: questionId,
    guess: readText(record, 'guess', source),
    summary: readText(record, 'summary', source),
    why: readText(record, 'why', source),
    steps: readSteps(record, source),
    analogy: readText(record, 'analogy', source),
    myths: readMyths(record, source),
    checks: readChecks(record, source),
    sources: readSources(record, source),
    viz: hasKey(record, 'viz') ? parseConceptViz(record.viz, childSource(source, 'viz')) : null,
  };
}
