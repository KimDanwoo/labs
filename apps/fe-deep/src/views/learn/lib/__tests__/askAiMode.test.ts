import { askAiMode } from '@views/learn/lib/askAiMode';
import assert from 'node:assert/strict';
import test from 'node:test';

test('before the answer is shown the AI only gives hints', () => {
  assert.equal(askAiMode('guess', false), 'hint');
  assert.equal(askAiMode('recall', false), 'hint');
});

test('once the answer is shown or the learn card is open the AI explains', () => {
  assert.equal(askAiMode('recall', true), 'explain');
  assert.equal(askAiMode('study', false), 'explain');
  assert.equal(askAiMode('check', false), 'explain');
});
