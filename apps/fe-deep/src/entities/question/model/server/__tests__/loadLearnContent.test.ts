import { loadLearnContent } from '@entities/question/model/server/loadLearnContent';
import { loadQuestionContent } from '@entities/question/model/server/loadQuestionContent';
import assert from 'node:assert/strict';
import test from 'node:test';

test('every learn file in content/questions loads and belongs to an existing question', async () => {
  const [learnById, { questions }] = await Promise.all([loadLearnContent(), loadQuestionContent()]);
  const questionIds = new Set(questions.map((question) => question.id));

  assert.ok(Object.keys(learnById).length > 0);
  for (const [questionId, learn] of Object.entries(learnById)) {
    assert.ok(questionIds.has(questionId), `${questionId}는 실제 질문이어야 한다`);
    assert.equal(learn?.question_id, questionId);
  }
});

test('the CORS preflight question has learn content with a sequence picture', async () => {
  const learn = (await loadLearnContent())['q-148'];
  assert.equal(learn?.viz?.type, 'sequence');
});
