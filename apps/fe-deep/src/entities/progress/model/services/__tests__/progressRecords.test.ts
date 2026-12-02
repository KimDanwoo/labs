import { addDays, localDateKey } from '@entities/progress/lib/progressDates';
import {
  filterByKnownStates,
  getCurrentStreak,
  getLocalProgress,
  getStudyHeatmap,
  recordReview,
  summarizeKnown,
} from '@entities/progress/model/services/progressRecords';
import { getProgressStore } from '@entities/progress/model/services/progressStorage';
import type { KnownState } from '@entities/progress/model/types/types';
import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';

function useMemoryStorage(t: TestContext): void {
  const values = new Map<string, string>();
  const names = ['window', 'localStorage'];
  const previous = names.map((name) => ({ name, descriptor: Object.getOwnPropertyDescriptor(globalThis, name) }));
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
  t.after(() => {
    for (const { name, descriptor } of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else Reflect.deleteProperty(globalThis, name);
    }
  });
}

const DAY_ONE = new Date(2026, 11, 1, 9);
const atDay = (day: number) => new Date(2026, 11, day, 9);
const QUESTIONS = [{ id: 'q-1' }, { id: 'q-2' }, { id: 'q-3' }];

test('date keys and day arithmetic follow the local calendar', () => {
  assert.equal(localDateKey(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(addDays('2026-11-30', 3), '2026-12-03');
});

test('heatmap counts each question once per local study day, early morning included', () => {
  assert.deepEqual(getStudyHeatmap({ '2026-11-19': ['q-1', 'q-2'], '2026-11-20': ['q-1'] }), {
    '2026-11-19': 2,
    '2026-11-20': 1,
  });
});

test('studying a question again today keeps yesterday on the heatmap', (t) => {
  useMemoryStorage(t);
  recordReview('q-1', false, new Date(2026, 10, 18, 1, 30));
  recordReview('q-1', true, new Date(2026, 10, 19, 23, 0));
  recordReview('q-1', true, new Date(2026, 10, 19, 23, 30));
  assert.deepEqual(getStudyHeatmap(), { '2026-11-18': 1, '2026-11-19': 1 });
});

test('the streak counts consecutive study days back from today, allowing today to be empty', () => {
  const today = new Date();
  const dayKey = (offset: number) =>
    localDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset));
  assert.equal(getCurrentStreak({ [dayKey(1)]: 1, [dayKey(2)]: 3, [dayKey(4)]: 1 }), 2);
  assert.equal(getCurrentStreak({ [dayKey(0)]: 1, [dayKey(1)]: 1 }), 2);
});

const idsAt = (day: number, states: readonly KnownState[]) =>
  filterByKnownStates(QUESTIONS, states, atDay(day)).map((question) => question.id);

test('filtering by known state leaves out known questions until their recheck day', (t) => {
  useMemoryStorage(t);
  recordReview('q-1', true, DAY_ONE);
  recordReview('q-2', false, DAY_ONE);
  const notKnown = ['unseen', 'unknown', 'recheck'] as const;

  assert.deepEqual(idsAt(7, notKnown), ['q-2', 'q-3']);
  assert.deepEqual(idsAt(8, notKnown), ['q-1', 'q-2', 'q-3']);
});

test('each known state can be picked on its own', (t) => {
  useMemoryStorage(t);
  recordReview('q-1', true, DAY_ONE);
  recordReview('q-2', false, DAY_ONE);

  assert.deepEqual(idsAt(7, ['known']), ['q-1']);
  assert.deepEqual(idsAt(7, ['unknown']), ['q-2']);
  assert.deepEqual(idsAt(7, ['unseen']), ['q-3']);
  assert.deepEqual(idsAt(8, ['recheck']), ['q-1']);
});

test('the summary splits questions into known, not yet known and unseen, and counts rechecks among the known', (t) => {
  useMemoryStorage(t);
  recordReview('q-1', true, DAY_ONE);
  recordReview('q-2', false, DAY_ONE);
  const ids = QUESTIONS.map((question) => question.id);
  assert.deepEqual(summarizeKnown(ids, getLocalProgress(), atDay(2)), { known: 1, unknown: 1, unseen: 1, recheck: 0 });
  assert.deepEqual(summarizeKnown(ids, getLocalProgress(), atDay(8)), { known: 1, unknown: 1, unseen: 1, recheck: 1 });
});

test('a review saves the question and the study day together', (t) => {
  useMemoryStorage(t);
  recordReview('q-1', true, DAY_ONE);
  const store = getProgressStore();
  assert.equal(store.questions['q-1']?.next_check, '2026-12-08');
  assert.deepEqual(store.activity, { '2026-12-01': ['q-1'] });
});
