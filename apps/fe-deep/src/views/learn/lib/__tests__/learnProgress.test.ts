import type { Question } from '@entities/question';
import { parseLearnProgress, restoreStudy, toLearnProgress } from '@views/learn/lib/learnProgress';
import { DEFAULT_SETTINGS } from '@views/learn/model/constants/study';
import assert from 'node:assert/strict';
import test from 'node:test';

const question = (id: string): Question => ({
  id,
  category_id: 'js',
  question: `${id} 질문`,
  answer: '',
  sub_category: '',
  difficulty: 'easy',
  order_num: 1,
  tags: [],
  show_in_daily: true,
  show_in_flashcard: true,
  follow_ups: [],
});

const QUESTIONS = ['q-3', 'q-1', 'q-2'].map(question);

test('saved progress round-trips and broken or foreign data is dropped', () => {
  const saved = toLearnProgress(DEFAULT_SETTINGS, QUESTIONS, 1);
  assert.deepEqual(parseLearnProgress(JSON.stringify(saved)), saved);
  assert.equal(parseLearnProgress('{not json'), null);
  assert.equal(parseLearnProgress(JSON.stringify({ ...saved, questionIds: [] })), null);
  assert.equal(parseLearnProgress(JSON.stringify({ ...saved, version: 2 })), null);
  assert.equal(parseLearnProgress(null), null);
});

test('restoring keeps the saved order even when the content comes back sorted', () => {
  const saved = toLearnProgress(DEFAULT_SETTINGS, QUESTIONS, 2);
  const restored = restoreStudy(
    saved,
    [...QUESTIONS].sort((a, b) => a.id.localeCompare(b.id)),
  );
  assert.deepEqual(
    restored?.questions.map((item) => item.id),
    ['q-3', 'q-1', 'q-2'],
  );
  assert.equal(restored?.currentIndex, 2);
});

test('a removed question is skipped and the current card is followed by id', () => {
  const saved = toLearnProgress(DEFAULT_SETTINGS, QUESTIONS, 2);
  const restored = restoreStudy(saved, [question('q-1'), question('q-2')]);
  assert.deepEqual(
    restored?.questions.map((item) => item.id),
    ['q-1', 'q-2'],
  );
  assert.equal(restored?.currentIndex, 1);
});

test('when the current card itself is gone the position stays within the list', () => {
  const saved = toLearnProgress(DEFAULT_SETTINGS, QUESTIONS, 2);
  const restored = restoreStudy(saved, [question('q-3')]);
  assert.equal(restored?.currentIndex, 0);
  assert.equal(restoreStudy(saved, []), null);
});
