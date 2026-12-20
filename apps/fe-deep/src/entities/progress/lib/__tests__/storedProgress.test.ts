import { isDateKey, migrateLegacyProgress, parseProgressStore } from '@entities/progress/lib/storedProgress';
import assert from 'node:assert/strict';
import test from 'node:test';

const REVIEWED = new Date(2026, 10, 18, 9).toISOString();
const KNOWN = {
  question_id: 'q-1',
  is_known: true,
  recheck_count: 0,
  next_check: '2026-11-25',
  last_reviewed: REVIEWED,
};
const UNKNOWN = { question_id: 'q-2', is_known: false, recheck_count: 0, next_check: null, last_reviewed: REVIEWED };
const VALID_STORE = {
  version: 1,
  questions: { 'q-1': KNOWN, 'q-2': UNKNOWN },
  activity: { '2026-11-18': ['q-1', 'q-2'] },
};

test('a valid store is returned as is and needs no repair', () => {
  assert.deepEqual(parseProgressStore(JSON.stringify(VALID_STORE)), { store: VALID_STORE, isRepaired: false });
});

test('one broken question entry is dropped without losing the others', () => {
  const raw = JSON.stringify({
    ...VALID_STORE,
    questions: { ...VALID_STORE.questions, 'q-3': null, 'q-4': { last_reviewed: 'yesterday' } },
  });
  const { store, isRepaired } = parseProgressStore(raw);
  assert.deepEqual(store.questions, VALID_STORE.questions);
  assert.equal(isRepaired, true);
});

test('a known question with a broken recheck date goes back to unknown so it is never hidden forever', () => {
  for (const brokenCheck of [null, '2026-02-30', 'soon']) {
    const raw = JSON.stringify({ ...VALID_STORE, questions: { 'q-1': { ...KNOWN, next_check: brokenCheck } } });
    assert.deepEqual(parseProgressStore(raw).store.questions['q-1'], { ...KNOWN, is_known: false, next_check: null });
  }
  const negative = JSON.stringify({ ...VALID_STORE, questions: { 'q-1': { ...KNOWN, recheck_count: -1 } } });
  assert.equal(parseProgressStore(negative).store.questions['q-1']?.is_known, false);
});

test('study activity keeps only real calendar days and unique question ids', () => {
  const raw = JSON.stringify({
    ...VALID_STORE,
    activity: { '2026-11-18': ['q-1', 'q-1', 3], '2026-13-01': ['q-2'], '2026-11-19': [] },
  });
  const { store, isRepaired } = parseProgressStore(raw);
  assert.deepEqual(store.activity, { '2026-11-18': ['q-1'] });
  assert.equal(isRepaired, true);
});

test('an unreadable value becomes an empty store that must be written back', () => {
  for (const raw of ['{not json', '[1,2]', 'null']) {
    const { store, isRepaired } = parseProgressStore(raw);
    assert.deepEqual(store, { version: 1, questions: {}, activity: {} });
    assert.equal(isRepaired, true);
  }
});

test('date keys must be real days on the calendar', () => {
  assert.equal(isDateKey('2026-12-01'), true);
  assert.equal(isDateKey('2026-02-30'), false);
  assert.equal(isDateKey('2026-12-1'), false);
  assert.equal(isDateKey(20261201), false);
});

test('legacy progress keeps its study days but starts every question as not yet known', () => {
  const legacy = JSON.stringify({
    'q-1': { status: 'mastered', last_reviewed: REVIEWED },
    'q-2': { status: 'learning', last_reviewed: REVIEWED },
    'q-3': { status: 'mastered', last_reviewed: 'not a date' },
    'q-4': 'oops',
  });
  assert.deepEqual(migrateLegacyProgress(legacy), {
    version: 1,
    questions: { 'q-1': { ...UNKNOWN, question_id: 'q-1' }, 'q-2': UNKNOWN },
    activity: { '2026-11-18': ['q-1', 'q-2'] },
  });
});

test('missing or unreadable legacy progress migrates to an empty store', () => {
  for (const raw of [null, '{not json', '[]']) {
    assert.deepEqual(migrateLegacyProgress(raw), { version: 1, questions: {}, activity: {} });
  }
});
