import { isEnterToSend } from '@shared/lib/isEnterToSend';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const enter = { key: 'Enter', shiftKey: false, nativeEvent: { isComposing: false } };

test('Enter alone sends the message', () => {
  assert.equal(isEnterToSend(enter), true);
});

test('Shift+Enter keeps the line break', () => {
  assert.equal(isEnterToSend({ ...enter, shiftKey: true }), false);
});

test('Enter while composing Korean does not send', () => {
  assert.equal(isEnterToSend({ ...enter, nativeEvent: { isComposing: true } }), false);
});

test('other keys do not send', () => {
  assert.equal(isEnterToSend({ ...enter, key: 'a' }), false);
});
