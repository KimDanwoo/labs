import { isErrorResult, readTextDelta, splitLines } from '@features/havruta/lib/claudeStream';
import assert from 'node:assert/strict';
import test from 'node:test';

const textDelta = (text: string) =>
  JSON.stringify({
    type: 'stream_event',
    event: { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } },
  });

test('reads the text of a streamed text delta', () => {
  assert.equal(readTextDelta(textDelta('왜 그럴까요?')), '왜 그럴까요?');
});

test('ignores other events, other deltas and broken lines', () => {
  assert.equal(readTextDelta(JSON.stringify({ type: 'system', subtype: 'init' })), null);
  const thinking = { type: 'stream_event', event: { type: 'content_block_delta', delta: { type: 'thinking_delta' } } };
  assert.equal(readTextDelta(JSON.stringify(thinking)), null);
  assert.equal(readTextDelta('{not json'), null);
  assert.equal(readTextDelta(''), null);
});

test('detects only failed results', () => {
  assert.equal(isErrorResult(JSON.stringify({ type: 'result', is_error: true })), true);
  assert.equal(isErrorResult(JSON.stringify({ type: 'result', is_error: false })), false);
  assert.equal(isErrorResult(textDelta('a')), false);
});

test('splits complete lines and keeps the unfinished tail', () => {
  assert.deepEqual(splitLines('a\nb\nc'), { lines: ['a', 'b'], rest: 'c' });
  assert.deepEqual(splitLines('a\n'), { lines: ['a'], rest: '' });
  assert.deepEqual(splitLines('partial'), { lines: [], rest: 'partial' });
});
