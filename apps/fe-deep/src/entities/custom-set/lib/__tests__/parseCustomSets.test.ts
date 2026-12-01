import { parseCustomSets } from '@entities/custom-set/lib/parseCustomSets';
import assert from 'node:assert/strict';
import test from 'node:test';

const VALID = { id: 'set-1', name: '면접 준비', question_ids: ['q-1', 'q-2'], updated_at: '2026-12-01T00:00:00.000Z' };

test('a valid store returns its sets as they are', () => {
  assert.deepEqual(parseCustomSets(JSON.stringify({ version: 1, sets: [VALID] })), [VALID]);
});

test('missing, broken or non-object storage reads as no sets', () => {
  for (const raw of [null, '{broken', '[]', JSON.stringify({ sets: 'nope' })]) {
    assert.deepEqual(parseCustomSets(raw), []);
  }
});

test('sets without an id, a name or any question are dropped, the rest are kept', () => {
  const raw = JSON.stringify({
    sets: [
      VALID,
      { ...VALID, id: '' },
      { ...VALID, id: 'set-2', name: '   ' },
      { ...VALID, id: 'set-3', question_ids: [] },
      null,
    ],
  });
  assert.deepEqual(
    parseCustomSets(raw).map((set) => set.id),
    ['set-1'],
  );
});

test('question ids are de-duplicated, non-strings removed, and duplicate set ids keep only the first', () => {
  const raw = JSON.stringify({
    sets: [
      { ...VALID, question_ids: ['q-1', 'q-1', 3, 'q-2'] },
      { ...VALID, name: '두 번째' },
    ],
  });
  const sets = parseCustomSets(raw);
  assert.equal(sets.length, 1);
  assert.deepEqual(sets[0]?.question_ids, ['q-1', 'q-2']);
});

test('names are trimmed and cut to 30 characters', () => {
  const raw = JSON.stringify({ sets: [{ ...VALID, name: `  ${'가'.repeat(40)}  ` }] });
  assert.equal(parseCustomSets(raw)[0]?.name.length, 30);
});
