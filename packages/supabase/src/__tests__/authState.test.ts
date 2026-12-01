import assert from 'node:assert/strict';
import { test } from 'node:test';

import { toLabAuthState } from '@repo/supabase/authState';

test('auth is hidden when the environment has no supabase settings', () => {
  assert.deepEqual(toLabAuthState({ isAvailable: false, isPending: false, isError: false, user: null }), {
    status: 'unavailable',
  });
});

test('a failed lookup hides auth instead of showing the signed-out state', () => {
  assert.deepEqual(toLabAuthState({ isAvailable: true, isPending: false, isError: true, user: undefined }), {
    status: 'unavailable',
  });
});

test('the state waits, then shows the user or the signed-out state', () => {
  assert.deepEqual(toLabAuthState({ isAvailable: true, isPending: true, isError: false, user: undefined }), {
    status: 'loading',
  });
  assert.deepEqual(toLabAuthState({ isAvailable: true, isPending: false, isError: false, user: null }), {
    status: 'signed-out',
  });
  assert.deepEqual(
    toLabAuthState({ isAvailable: true, isPending: false, isError: false, user: { id: 'user-1', nickname: '단우' } }),
    {
      status: 'signed-in',
      user: { id: 'user-1', nickname: '단우' },
    },
  );
});
