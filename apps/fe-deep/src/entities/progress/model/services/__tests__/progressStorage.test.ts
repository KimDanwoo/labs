import { getLocalProgress, getStudyHeatmap, recordReview } from '@entities/progress/model/services/progressRecords';
import { getProgressStore, saveProgressStore } from '@entities/progress/model/services/progressStorage';
import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';

const NEW_KEY = 'fe-deep-known';
const LEGACY_KEY = 'fe-interview-progress';
const REVIEWED = new Date(2026, 9, 1, 12).toISOString();
const LEGACY = JSON.stringify({ 'q-1': { status: 'mastered', last_reviewed: REVIEWED } });

function mockBrowserStorage(t: TestContext, values: Map<string, string>, isBlocked = false) {
  const names = ['window', 'localStorage'];
  const previous = names.map((name) => ({ name, descriptor: Object.getOwnPropertyDescriptor(globalThis, name) }));
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => {
        if (isBlocked) throw new Error('blocked');
        return values.get(key) ?? null;
      },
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

test('progress stays safe on the server without browser storage', () => {
  assert.deepEqual(getProgressStore(), { version: 1, questions: {}, activity: {} });
  assert.doesNotThrow(() => saveProgressStore({ version: 1, questions: {}, activity: {} }));
});

test('legacy progress migrates once: its study days stay, "알았어요" starts over, and the old key is left alone', (t) => {
  const values = new Map([[LEGACY_KEY, LEGACY]]);
  mockBrowserStorage(t, values);

  assert.equal(getLocalProgress()['q-1']?.is_known, false);
  assert.deepEqual(getStudyHeatmap(), { '2026-10-01': 1 });
  assert.equal(values.get(LEGACY_KEY), LEGACY);
  assert.ok(values.has(NEW_KEY));

  values.set(LEGACY_KEY, JSON.stringify({ 'q-9': { status: 'learning', last_reviewed: REVIEWED } }));
  assert.equal(getLocalProgress()['q-9'], undefined);
});

test('a corrupted new store is repaired to empty instead of bringing legacy progress back', (t) => {
  const values = new Map([
    [LEGACY_KEY, LEGACY],
    [NEW_KEY, '{broken'],
  ]);
  mockBrowserStorage(t, values);
  assert.deepEqual(getLocalProgress(), {});
  assert.deepEqual(JSON.parse(values.get(NEW_KEY) ?? ''), { version: 1, questions: {}, activity: {} });
});

test('blocked storage reads as empty without migrating or writing anything', (t) => {
  const values = new Map([[LEGACY_KEY, LEGACY]]);
  mockBrowserStorage(t, values, true);
  assert.deepEqual(getLocalProgress(), {});
  assert.equal(values.has(NEW_KEY), false);
});

test('a broken saved entry does not wipe the other records when a card is studied', (t) => {
  const kept = { question_id: 'q-1', is_known: false, recheck_count: 0, next_check: null, last_reviewed: REVIEWED };
  const values = new Map([
    [NEW_KEY, JSON.stringify({ version: 1, questions: { 'q-1': kept, 'q-2': null }, activity: {} })],
  ]);
  mockBrowserStorage(t, values);
  recordReview('q-9', true);
  const saved = JSON.parse(values.get(NEW_KEY) ?? '');
  assert.deepEqual(Object.keys(saved.questions).sort(), ['q-1', 'q-9']);
  assert.deepEqual(saved.questions['q-1'], kept);
});
