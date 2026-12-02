import {
  SEQUENCE_DIRECTIONS,
  SEQUENCE_SIDES,
  TIMELINE_KINDS,
  TIMELINE_RANGE,
  VIZ_ITEM_MARKS,
  VIZ_TYPES,
} from '@entities/question/model/constants/learn';
import {
  assertUniqueTexts,
  childSource,
  fail,
  hasKey,
  isRecord,
  itemSource,
  readBooleanValue,
  readChoice,
  readIntegerIn,
  readList,
  readNumberIn,
  readRawLines,
  readRecord,
  readText,
  readTextList,
  toText,
  type UnknownRecord,
} from '@entities/question/model/server/contentReader';
import type {
  BoardColumn,
  BoardFrame,
  BoardViz,
  ConceptViz,
  FlowViz,
  SequenceFrame,
  SequencePair,
  SequenceViz,
  TimelineFrame,
  TimelineMilestones,
  TimelineRow,
  TimelineSegment,
  TimelineViz,
  VizItem,
  VizType,
} from '@entities/question/model/types/learn';

const PAIR_RANGE = { min: SEQUENCE_SIDES, max: SEQUENCE_SIDES };
const AT_LEAST_ONE = { min: 1 };

function toPair<T>(items: T[], source: string): SequencePair<T> {
  const [left, right] = items;
  const isIncomplete = left === undefined || right === undefined;
  if (isIncomplete) return fail(source, `항목이 정확히 ${SEQUENCE_SIDES}개여야 한다.`);
  return [left, right];
}

function readEach<T>(
  record: UnknownRecord,
  key: string,
  source: string,
  toItem: (value: unknown, at: string) => T,
): T[] {
  const listSource = childSource(source, key);
  return readList(record[key], listSource, AT_LEAST_ONE).map((value, index) =>
    toItem(value, itemSource(listSource, index)),
  );
}

function parseFlow(value: unknown, source: string): FlowViz {
  const record = readRecord(value, source, { required: ['type', 'steps'] });
  const steps = readEach(record, 'steps', source, (step, at) => {
    const item = readRecord(step, at, { required: ['label', 'caption'], optional: ['skip'] });
    const skip = hasKey(item, 'skip') ? readBooleanValue(item, 'skip', at) : false;
    return { label: readText(item, 'label', at), caption: readText(item, 'caption', at), skip };
  });
  return { type: 'flow', steps };
}

function readFacts(record: UnknownRecord, source: string): SequencePair<string[]> {
  const factsSource = childSource(source, 'facts');
  const sides = readList(record.facts, factsSource, PAIR_RANGE).map((side, index) => {
    const sideSource = itemSource(factsSource, index);
    return readList(side, sideSource).map((fact, factIndex) => toText(fact, itemSource(sideSource, factIndex)));
  });
  return toPair(sides, factsSource);
}

function parseSequenceFrames(record: UnknownRecord, source: string, messageCount: number): SequenceFrame[] {
  const raw = readEach(record, 'frames', source, (frame, at) => ({
    at,
    item: readRecord(frame, at, { required: ['message_count', 'caption'], optional: ['facts'] }),
  }));
  return raw.reduce<SequenceFrame[]>((frames, { at, item }) => {
    const previousFacts = frames.at(-1)?.facts ?? [[], []];
    const facts = hasKey(item, 'facts') ? readFacts(item, at) : previousFacts;
    const frame = {
      message_count: readIntegerIn(item, 'message_count', at, { min: 0, max: messageCount }),
      caption: readText(item, 'caption', at),
      facts,
    };
    return [...frames, frame];
  }, []);
}

function parseSequence(value: unknown, source: string): SequenceViz {
  const record = readRecord(value, source, {
    required: ['type', 'actors', 'messages', 'frames'],
    optional: ['fact_labels'],
  });
  const messages = readEach(record, 'messages', source, (message, at) => {
    const item = readRecord(message, at, { required: ['direction', 'label', 'detail'] });
    return {
      direction: readChoice(item, 'direction', at, SEQUENCE_DIRECTIONS),
      label: readText(item, 'label', at),
      detail: readText(item, 'detail', at),
    };
  });
  const factLabels = hasKey(record, 'fact_labels')
    ? toPair(readTextList(record, 'fact_labels', source, PAIR_RANGE), childSource(source, 'fact_labels'))
    : null;
  return {
    type: 'sequence',
    actors: toPair(readTextList(record, 'actors', source, PAIR_RANGE), childSource(source, 'actors')),
    fact_labels: factLabels,
    messages,
    frames: parseSequenceFrames(record, source, messages.length),
  };
}

function readItem(value: unknown, source: string): VizItem {
  if (typeof value === 'string') return { text: toText(value, source), mark: null };
  const item = readRecord(value, source, { required: ['text', 'mark'] });
  return { text: readText(item, 'text', source), mark: readChoice(item, 'mark', source, VIZ_ITEM_MARKS) };
}

function readBoardColumns(record: UnknownRecord, source: string): BoardColumn[] {
  const columns = readEach(record, 'columns', source, (column, at) => {
    const item = readRecord(column, at, { required: ['id', 'title'] });
    return { id: readText(item, 'id', at), title: readText(item, 'title', at) };
  });
  assertUniqueTexts(
    columns.map((column) => column.id),
    childSource(source, 'columns'),
  );
  return columns;
}

function readFrameColumns(item: UnknownRecord, source: string, columnIds: string[]): Record<string, VizItem[]> {
  const columnsSource = childSource(source, 'columns');
  const columns = readRecord(item.columns, columnsSource, { required: [], optional: columnIds });
  return Object.fromEntries(
    Object.entries(columns).map(([id, items]) => {
      const listSource = childSource(columnsSource, id);
      return [id, readList(items, listSource).map((cell, index) => readItem(cell, itemSource(listSource, index)))];
    }),
  );
}

function readLine(item: UnknownRecord, source: string, code: string[] | null): number | null {
  if (!hasKey(item, 'line')) return null;
  if (code === null) return fail(childSource(source, 'line'), 'code가 없으면 line을 쓸 수 없다.');
  return readIntegerIn(item, 'line', source, { min: 0, max: code.length - 1 });
}

function parseBoard(value: unknown, source: string): BoardViz {
  const record = readRecord(value, source, { required: ['type', 'columns', 'frames'], optional: ['code'] });
  const code = hasKey(record, 'code') ? readRawLines(record, 'code', source) : null;
  const columns = readBoardColumns(record, source);
  const columnIds = columns.map((column) => column.id);
  const emptyColumns: Record<string, VizItem[]> = Object.fromEntries(columnIds.map((id) => [id, []]));
  const raw = readEach(record, 'frames', source, (frame, at) => ({
    at,
    item: readRecord(frame, at, { required: ['caption'], optional: ['line', 'columns'] }),
  }));
  const frames = raw.reduce<BoardFrame[]>((resolved, { at, item }) => {
    const previous = resolved.at(-1)?.columns ?? emptyColumns;
    const changed = hasKey(item, 'columns') ? readFrameColumns(item, at, columnIds) : {};
    return [
      ...resolved,
      { caption: readText(item, 'caption', at), line: readLine(item, at, code), columns: { ...previous, ...changed } },
    ];
  }, []);
  return { type: 'board', code, columns, frames };
}

function readMilestones(row: UnknownRecord, source: string): TimelineMilestones | null {
  if (!hasKey(row, 'milestones')) return null;
  const milestonesSource = childSource(source, 'milestones');
  const milestones = readRecord(row.milestones, milestonesSource, { required: ['visible_at', 'interactive_at'] });
  const visibleAt = readNumberIn(milestones, 'visible_at', milestonesSource, TIMELINE_RANGE);
  const interactiveAt = readNumberIn(milestones, 'interactive_at', milestonesSource, TIMELINE_RANGE);
  if (interactiveAt < visibleAt) fail(milestonesSource, 'interactive_at은 visible_at보다 앞설 수 없다.');
  return { visible_at: visibleAt, interactive_at: interactiveAt };
}

function readSegment(value: unknown, source: string): TimelineSegment {
  const item = readRecord(value, source, { required: ['label', 'start', 'end', 'kind'] });
  const start = readNumberIn(item, 'start', source, TIMELINE_RANGE);
  const end = readNumberIn(item, 'end', source, TIMELINE_RANGE);
  if (end <= start) fail(source, 'end는 start보다 커야 한다.');
  return { label: readText(item, 'label', source), start, end, kind: readChoice(item, 'kind', source, TIMELINE_KINDS) };
}

function readTimelineRow(value: unknown, source: string): TimelineRow {
  const row = readRecord(value, source, { required: ['name', 'segments'], optional: ['milestones'] });
  return {
    name: readText(row, 'name', source),
    milestones: readMilestones(row, source),
    segments: readEach(row, 'segments', source, readSegment),
  };
}

function readTimelineFrames(record: UnknownRecord, source: string): TimelineFrame[] {
  const frames = readEach(record, 'frames', source, (frame, at) => {
    const item = readRecord(frame, at, { required: ['at', 'caption'] });
    return { at: readNumberIn(item, 'at', at, TIMELINE_RANGE), caption: readText(item, 'caption', at) };
  });
  const backwardIndex = frames.findIndex((frame, index) => index > 0 && frame.at < (frames[index - 1]?.at ?? 0));
  if (backwardIndex >= 0)
    fail(itemSource(childSource(source, 'frames'), backwardIndex), 'at은 앞 프레임보다 작을 수 없다.');
  return frames;
}

function parseTimeline(value: unknown, source: string): TimelineViz {
  const record = readRecord(value, source, { required: ['type', 'note', 'rows', 'frames'] });
  return {
    type: 'timeline',
    note: readText(record, 'note', source),
    rows: readEach(record, 'rows', source, readTimelineRow),
    frames: readTimelineFrames(record, source),
  };
}

const VIZ_PARSERS: Record<VizType, (value: unknown, source: string) => ConceptViz> = {
  flow: parseFlow,
  sequence: parseSequence,
  board: parseBoard,
  timeline: parseTimeline,
};

export function parseConceptViz(value: unknown, source: string): ConceptViz {
  if (!isRecord(value)) return fail(source, '객체여야 한다.');
  return VIZ_PARSERS[readChoice(value, 'type', source, VIZ_TYPES)](value, source);
}
