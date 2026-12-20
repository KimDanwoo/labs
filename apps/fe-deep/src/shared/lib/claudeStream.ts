type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseLine(line: string): UnknownRecord | null {
  try {
    const value: unknown = JSON.parse(line);
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}

export function readTextDelta(line: string): string | null {
  const record = parseLine(line);
  const event = record?.event;
  if (record?.type !== 'stream_event') return null;
  if (!isRecord(event)) return null;
  const delta = event.delta;
  const isTextDelta = event.type === 'content_block_delta' && isRecord(delta) && delta.type === 'text_delta';
  if (!isTextDelta) return null;
  return typeof delta.text === 'string' ? delta.text : null;
}

export function isErrorResult(line: string): boolean {
  const record = parseLine(line);
  return record?.type === 'result' && record.is_error === true;
}

export function splitLines(buffer: string): { lines: string[]; rest: string } {
  const parts = buffer.split('\n');
  return { lines: parts.slice(0, -1), rest: parts.at(-1) ?? '' };
}
