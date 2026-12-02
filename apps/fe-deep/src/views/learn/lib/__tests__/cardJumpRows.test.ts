import type { QuestionRecord } from '@entities/progress';
import type { Question } from '@entities/question';
import { cardJumpRows } from '@views/learn/lib/cardJumpRows';
import assert from 'node:assert/strict';
import test from 'node:test';

const NOW = new Date('2026-12-02T09:00:00');

const question = (id: string, text: string): Question => ({
  id,
  category_id: 'js',
  question: text,
  answer: '',
  sub_category: '',
  difficulty: 'easy',
  order_num: 1,
  tags: [],
  show_in_daily: true,
  show_in_flashcard: true,
  follow_ups: [],
});

const record = (id: string, isKnown: boolean, nextCheck: string | null): QuestionRecord => ({
  question_id: id,
  is_known: isKnown,
  recheck_count: 0,
  next_check: nextCheck,
  last_reviewed: '2026-11-30',
});

const QUESTIONS = [question('q-1', '클로저란?'), question('q-2', '이벤트 루프란?'), question('q-3', '호이스팅이란?')];

test('each row keeps the question order and marks only the current card', () => {
  const rows = cardJumpRows(QUESTIONS, {}, { index: 1, state: 'unseen' }, NOW);

  assert.deepEqual(
    rows.map((row) => [row.index, row.prompt, row.isCurrent]),
    [
      [0, '클로저란?', false],
      [1, '이벤트 루프란?', true],
      [2, '호이스팅이란?', false],
    ],
  );
});

test('each row carries the known state of its own record', () => {
  const records = { 'q-1': record('q-1', true, '2026-12-30'), 'q-2': record('q-2', false, null) };

  const rows = cardJumpRows(QUESTIONS, records, { index: 2, state: 'unseen' }, NOW);

  assert.deepEqual(
    rows.map((row) => row.state),
    ['known', 'unknown', 'unseen'],
  );
});

test('the current row shows the state the card has on screen, not the stored one', () => {
  const records = { 'q-1': record('q-1', false, null) };

  const rows = cardJumpRows(QUESTIONS, records, { index: 0, state: 'known' }, NOW);

  assert.equal(rows[0]?.state, 'known');
});
