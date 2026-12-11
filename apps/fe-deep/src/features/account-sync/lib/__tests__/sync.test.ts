import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MAX_UNREACHED_OP_AGE_MS } from '@features/account-sync/config/sync';
import {
  classifyOpError,
  countsTowardGivingUp,
  hasOutlivedUnreached,
} from '@features/account-sync/lib/classifyOpError';
import { buildImportPayload, hasGuestData, summarizeGuest } from '@features/account-sync/lib/guestPayload';
import { parseAccountData } from '@features/account-sync/lib/parseAccountData';

const SNAPSHOT = {
  generation: 2,
  records: [
    {
      question_id: 'q-1',
      is_known: true,
      recheck_count: 1,
      next_check: '2026-12-31',
      last_reviewed: '2026-12-01T10:00:00+00:00',
    },
    {
      question_id: 'q-2',
      is_known: false,
      recheck_count: 0,
      next_check: null,
      last_reviewed: '2026-12-01T11:00:00+00:00',
    },
  ],
  activity: [
    { day: '2026-12-01', question_id: 'q-1' },
    { day: '2026-12-01', question_id: 'q-2' },
  ],
  bookmarks: ['q-1', 'q-1', 3],
  sets: [
    {
      id: '11111111-1111-1111-1111-111111111111',
      name: '면접',
      question_ids: ['q-1'],
      updated_at: '2026-12-01T10:00:00+00:00',
    },
  ],
};

test('a server snapshot becomes the local stores', () => {
  const data = parseAccountData(SNAPSHOT);
  assert.equal(data?.generation, 2);
  assert.equal(data?.progress.questions['q-1']?.next_check, '2026-12-31');
  assert.deepEqual(data?.progress.activity['2026-12-01'], ['q-1', 'q-2']);
  assert.deepEqual(data?.bookmarks, ['q-1']);
  assert.equal(data?.sets[0]?.name, '면접');
});

test('a malformed snapshot is rejected instead of wiping the cache', () => {
  assert.equal(parseAccountData(null), null);
  assert.equal(parseAccountData({ ...SNAPSHOT, generation: -1 }), null);
  assert.equal(parseAccountData({ records: [] }), null);
});

test('guest data turns into one import payload', () => {
  const data = parseAccountData(SNAPSHOT);
  assert.ok(data);
  const payload = buildImportPayload(data);
  assert.equal(payload.records.length, 2);
  assert.deepEqual(payload.activity, [
    { day: '2026-12-01', question_id: 'q-1' },
    { day: '2026-12-01', question_id: 'q-2' },
  ]);
  assert.deepEqual(payload.sets, [{ name: '면접', question_ids: ['q-1'] }]);
  assert.deepEqual(summarizeGuest(data), { records: 2, bookmarks: 1, sets: 1 });
  assert.equal(hasGuestData(data), true);
});

test('an empty browser has nothing to import', () => {
  const empty = { progress: { version: 1, questions: {}, activity: {} }, bookmarks: [], sets: [] };
  assert.equal(hasGuestData(empty), false);
});

test('server errors decide whether an operation is retried, dropped or reset', () => {
  assert.equal(classifyOpError('FD002'), 'stale');
  assert.equal(classifyOpError('FD001'), 'drop');
  assert.equal(classifyOpError('23514'), 'drop');
  assert.equal(classifyOpError('22P02'), 'drop');
  assert.equal(classifyOpError('42501'), 'retry');
  assert.equal(classifyOpError(undefined), 'retry');
  assert.equal(classifyOpError('PGRST301'), 'retry');
});

test('unreached requests and lapsed sessions do not count toward giving up', () => {
  assert.equal(countsTowardGivingUp({ code: '', status: 0 }), false);
  assert.equal(countsTowardGivingUp({ code: '42501', status: 401 }), false);
  assert.equal(countsTowardGivingUp({ code: 'PGRST303', status: 401 }), false);
  assert.equal(classifyOpError(''), 'retry');
  assert.equal(countsTowardGivingUp({ code: undefined, status: 502 }), true);
  assert.equal(countsTowardGivingUp({ code: '57014', status: 500 }), true);
});

test('an op blocked while online is given up only after the age cap', () => {
  const blocked = { code: '', status: 0 };
  assert.equal(hasOutlivedUnreached(blocked, MAX_UNREACHED_OP_AGE_MS - 1, true), false);
  assert.equal(hasOutlivedUnreached(blocked, MAX_UNREACHED_OP_AGE_MS, true), true);
  assert.equal(hasOutlivedUnreached(blocked, MAX_UNREACHED_OP_AGE_MS, false), false);
  assert.equal(hasOutlivedUnreached({ code: '42501', status: 401 }, MAX_UNREACHED_OP_AGE_MS, true), false);
});
