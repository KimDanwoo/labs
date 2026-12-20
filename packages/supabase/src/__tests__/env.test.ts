import assert from 'node:assert/strict';
import { test } from 'node:test';

import { authCookieOptions } from '@repo/supabase/cookieOptions';
import { parseSupabaseEnv } from '@repo/supabase/env';

const VALID = { url: 'https://ref.supabase.co', publishableKey: 'sb_publishable_x', cookieDomain: '.danwoo.dev' };

test('a complete environment is parsed', () => {
  assert.deepEqual(parseSupabaseEnv(VALID), VALID);
});

test('an empty cookie domain means host-only cookies', () => {
  assert.equal(parseSupabaseEnv({ ...VALID, cookieDomain: '' })?.cookieDomain, undefined);
});

test('missing or malformed values disable auth instead of crashing', () => {
  assert.equal(parseSupabaseEnv({ ...VALID, url: undefined }), null);
  assert.equal(parseSupabaseEnv({ ...VALID, cookieDomain: 'danwoo.dev' }), null);
});

test('shared cookies are secure and scoped to the parent domain', () => {
  assert.deepEqual(authCookieOptions('.danwoo.dev', true), {
    path: '/',
    sameSite: 'lax',
    secure: true,
    domain: '.danwoo.dev',
  });
  assert.deepEqual(authCookieOptions(undefined, true), { path: '/', sameSite: 'lax', secure: true });
  assert.deepEqual(authCookieOptions(undefined, false), { path: '/', sameSite: 'lax', secure: false });
});
