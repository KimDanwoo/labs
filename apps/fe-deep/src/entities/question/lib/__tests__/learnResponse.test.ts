import { isLearnContentFor, isLearnQuestionIds } from '@entities/question/lib/learnResponse';
import assert from 'node:assert/strict';
import test from 'node:test';

const VALID = {
  question_id: 'q-148',
  guess: '추측',
  summary: '요약',
  why: '이유',
  analogy: '비유',
  steps: [],
  myths: [],
  checks: [],
  sources: ['https://fetch.spec.whatwg.org/#http-cors-protocol'],
  viz: null,
};

test('learn content is accepted only for the question it was requested for', () => {
  assert.equal(isLearnContentFor(VALID, 'q-148'), true);
  assert.equal(isLearnContentFor(VALID, 'q-1'), false);
});

test('learn content with missing fields or non-https sources is rejected', () => {
  assert.equal(isLearnContentFor({ ...VALID, summary: 3 }, 'q-148'), false);
  assert.equal(isLearnContentFor({ ...VALID, steps: 'one' }, 'q-148'), false);
  assert.equal(isLearnContentFor({ ...VALID, sources: ['javascript:alert(1)'] }, 'q-148'), false);
  assert.equal(isLearnContentFor({ ...VALID, sources: ['http://example.com'] }, 'q-148'), false);
  assert.equal(isLearnContentFor(null, 'q-148'), false);
});

test('the learn index must be a list of question ids', () => {
  assert.equal(isLearnQuestionIds({ question_ids: ['q-148'] }), true);
  assert.equal(isLearnQuestionIds({ question_ids: [148] }), false);
  assert.equal(isLearnQuestionIds([]), false);
});
