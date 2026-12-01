import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readNickname } from '@repo/supabase/claims';
import { loginHref, resolveSafeRedirect, toAuthNotice, withAuthNotice } from '@repo/supabase/sites';

const FE_DEEP = 'https://fe-deep.danwoo.dev';

test('a path and another lab site are kept as the return address', () => {
  assert.equal(resolveSafeRedirect('/learn?set=a', FE_DEEP), 'https://fe-deep.danwoo.dev/learn?set=a');
  assert.equal(resolveSafeRedirect('https://game.danwoo.dev/sudoku', FE_DEEP), 'https://game.danwoo.dev/sudoku');
});

test('foreign, protocol-relative and script urls fall back to the site root', () => {
  const unsafe = [
    'https://evil.example/x',
    '//evil.example',
    '/\\evil.example',
    'javascript:alert(1)',
    'http://game.danwoo.dev',
    'https://saju.danwoo.dev/',
    'https://lab.danwoo.dev/',
    '/\t/evil.com',
    '/\n/evil.com',
    '/\r/evil.com',
    '\t//evil.com',
  ];
  for (const next of unsafe) assert.equal(resolveSafeRedirect(next, FE_DEEP), 'https://fe-deep.danwoo.dev/');
});

test('an encoded control character stays a path on the same site', () => {
  assert.equal(new URL(resolveSafeRedirect('/%09/evil.com', FE_DEEP)).origin, FE_DEEP);
});

test('a missing next goes to the site root and the local origin works in development', () => {
  assert.equal(resolveSafeRedirect(null, FE_DEEP), 'https://fe-deep.danwoo.dev/');
  assert.equal(
    resolveSafeRedirect('http://localhost:3001/mypage', 'http://localhost:3001'),
    'http://localhost:3001/mypage',
  );
});

test('the login href carries the return path', () => {
  assert.equal(loginHref('/learn?set=a'), '/auth/login?next=%2Flearn%3Fset%3Da');
});

test('only known notices are accepted', () => {
  assert.equal(new URL(withAuthNotice('/mypage/account', FE_DEEP, 'deleted')).search, '?auth=deleted');
  assert.equal(toAuthNotice('deleted'), 'deleted');
  assert.equal(toAuthNotice('<script>'), null);
  assert.equal(toAuthNotice(null), null);
});

test('the kakao nickname is read from the metadata with a generic fallback', () => {
  assert.equal(readNickname({ name: '  단우 ', preferred_username: '다른' }), '단우');
  assert.equal(readNickname({ preferred_username: '단우' }), '단우');
  assert.equal(readNickname(undefined), '카카오 사용자');
  assert.equal(readNickname({ name: 3 }), '카카오 사용자');
});
