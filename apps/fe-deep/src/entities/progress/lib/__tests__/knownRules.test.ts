import { knownState, reviewRecord } from '@entities/progress/lib/knownRules';
import assert from 'node:assert/strict';
import test from 'node:test';

const DAY_ONE = new Date(2026, 11, 1, 9);
const atDay = (day: number) => new Date(2026, 11, day, 9);

test('a question nobody has studied is unseen', () => {
  assert.equal(knownState(undefined, '2026-12-01'), 'unseen');
});

test('checking "알았어요" hides the question for 7 days, then brings it back for a recheck', () => {
  const known = reviewRecord(undefined, 'q-1', true, DAY_ONE);
  assert.deepEqual(
    { ...known, last_reviewed: '' },
    { question_id: 'q-1', is_known: true, recheck_count: 0, next_check: '2026-12-08', last_reviewed: '' },
  );
  assert.equal(knownState(known, '2026-12-07'), 'known');
  assert.equal(knownState(known, '2026-12-08'), 'recheck');
});

test('each confirmed recheck pushes the next one further out: 30, 90, then 180 days', () => {
  const first = reviewRecord(undefined, 'q-1', true, DAY_ONE);
  const second = reviewRecord(first, 'q-1', true, atDay(8));
  assert.equal(second.recheck_count, 1);
  assert.equal(second.next_check, '2027-01-07');
  const third = reviewRecord(second, 'q-1', true, new Date(2027, 0, 7, 9));
  assert.equal(third.recheck_count, 2);
  assert.equal(third.next_check, '2027-04-07');
  const fourth = reviewRecord(third, 'q-1', true, new Date(2027, 3, 7, 9));
  assert.equal(fourth.recheck_count, 3);
  assert.equal(fourth.next_check, '2027-10-04');
  const fifth = reviewRecord(fourth, 'q-1', true, new Date(2027, 9, 4, 9));
  assert.equal(fifth.recheck_count, 4);
  assert.equal(fifth.next_check, '2028-04-01');
});

test('checking a known question again before its recheck keeps the schedule', () => {
  const first = reviewRecord(undefined, 'q-1', true, DAY_ONE);
  const again = reviewRecord(first, 'q-1', true, atDay(3));
  assert.equal(again.next_check, '2026-12-08');
  assert.equal(again.recheck_count, 0);
});

test('leaving the box unchecked marks the question unknown and starts over', () => {
  const first = reviewRecord(undefined, 'q-1', true, DAY_ONE);
  const forgot = reviewRecord(first, 'q-1', false, atDay(8));
  assert.equal(forgot.is_known, false);
  assert.equal(forgot.next_check, null);
  assert.equal(knownState(forgot, '2026-12-08'), 'unknown');
  const relearned = reviewRecord(forgot, 'q-1', true, atDay(9));
  assert.equal(relearned.next_check, '2026-12-16');
  assert.equal(relearned.recheck_count, 0);
});

test('every review stamps the time it happened', () => {
  assert.equal(reviewRecord(undefined, 'q-1', false, DAY_ONE).last_reviewed, DAY_ONE.toISOString());
});
