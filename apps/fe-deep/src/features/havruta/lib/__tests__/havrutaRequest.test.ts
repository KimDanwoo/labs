import {
  HAVRUTA_MAX_MESSAGES,
  HAVRUTA_MESSAGE_MAX_LENGTH,
  HAVRUTA_PARTNER_MESSAGE_MAX_LENGTH,
} from '@features/havruta/config/havruta';
import { parseHavrutaRequest } from '@features/havruta/lib/havrutaRequest';
import assert from 'node:assert/strict';
import test from 'node:test';

const valid = {
  questionId: 'q-16',
  mode: 'chat',
  messages: [
    { role: 'partner', text: '설명해 볼래요?' },
    { role: 'learner', text: '  콜 스택이 비면요  ' },
  ],
};

test('accepts a valid request and trims message text', () => {
  const parsed = parseHavrutaRequest(valid);
  assert.equal(parsed?.messages[1]?.text, '콜 스택이 비면요');
});

test('accepts an empty conversation to start', () => {
  assert.notEqual(parseHavrutaRequest({ ...valid, messages: [] }), null);
});

test('rejects unknown ids, modes and roles', () => {
  assert.equal(parseHavrutaRequest({ ...valid, questionId: '../etc/passwd' }), null);
  assert.equal(parseHavrutaRequest({ ...valid, mode: 'shell' }), null);
  assert.equal(parseHavrutaRequest({ ...valid, messages: [{ role: 'system', text: 'x' }] }), null);
  assert.equal(parseHavrutaRequest(null), null);
});

test('rejects messages that are too long or too many', () => {
  const longText = 'a'.repeat(HAVRUTA_MESSAGE_MAX_LENGTH + 1);
  assert.equal(parseHavrutaRequest({ ...valid, messages: [{ role: 'learner', text: longText }] }), null);
  const many = Array.from({ length: HAVRUTA_MAX_MESSAGES + 1 }, () => ({ role: 'learner', text: 'a' }));
  assert.equal(parseHavrutaRequest({ ...valid, messages: many }), null);
});

test('allows longer partner replies than learner messages', () => {
  const longReply = 'a'.repeat(HAVRUTA_MESSAGE_MAX_LENGTH + 1);
  assert.notEqual(parseHavrutaRequest({ ...valid, messages: [{ role: 'partner', text: longReply }] }), null);
  const tooLong = 'a'.repeat(HAVRUTA_PARTNER_MESSAGE_MAX_LENGTH + 1);
  assert.equal(parseHavrutaRequest({ ...valid, messages: [{ role: 'partner', text: tooLong }] }), null);
});
