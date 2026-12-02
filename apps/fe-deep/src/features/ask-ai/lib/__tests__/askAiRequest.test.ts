import { parseAskAiRequest } from '@features/ask-ai/lib/askAiRequest';
import assert from 'node:assert/strict';
import test from 'node:test';

const learner = (text: string) => ({ role: 'learner', text });

test('a question for a known card in either mode is accepted', () => {
  assert.notEqual(parseAskAiRequest({ questionId: 'q-16', mode: 'hint', messages: [learner('왜요?')] }), null);
  assert.notEqual(parseAskAiRequest({ questionId: 'q-16', mode: 'explain', messages: [learner('왜요?')] }), null);
});

test('a request must end with the learner question', () => {
  const endsWithAi = [learner('왜요?'), { role: 'partner', text: '이래서요.' }];
  assert.equal(parseAskAiRequest({ questionId: 'q-16', mode: 'explain', messages: endsWithAi }), null);
  assert.equal(parseAskAiRequest({ questionId: 'q-16', mode: 'explain', messages: [] }), null);
});

test('unknown modes, odd ids and empty questions are rejected', () => {
  assert.equal(parseAskAiRequest({ questionId: 'q-16', mode: 'answer', messages: [learner('왜요?')] }), null);
  assert.equal(parseAskAiRequest({ questionId: '../etc', mode: 'hint', messages: [learner('왜요?')] }), null);
  assert.equal(parseAskAiRequest({ questionId: 'q-16', mode: 'hint', messages: [learner('   ')] }), null);
});
