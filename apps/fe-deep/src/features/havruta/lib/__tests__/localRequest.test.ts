import { isLocalRequest } from '@features/havruta/lib/localRequest';
import assert from 'node:assert/strict';
import test from 'node:test';

const request = (url: string, headers: Record<string, string>) => new Request(url, { headers });

test('allows same-origin requests to localhost', () => {
  assert.equal(isLocalRequest(request('http://localhost:3009/api/havruta', { host: 'localhost:3009' })), true);
  const sameOrigin = { host: '127.0.0.1:3009', 'sec-fetch-site': 'same-origin' };
  assert.equal(isLocalRequest(request('http://127.0.0.1:3009/api/havruta', sameOrigin)), true);
});

test('rejects other hosts and cross-site browser requests', () => {
  assert.equal(isLocalRequest(request('http://192.168.0.5:3009/api/havruta', { host: '192.168.0.5:3009' })), false);
  assert.equal(isLocalRequest(request('http://localhost:3009/api/havruta', { host: 'evil.example' })), false);
  const crossSite = { host: 'localhost:3009', 'sec-fetch-site': 'cross-site' };
  assert.equal(isLocalRequest(request('http://localhost:3009/api/havruta', crossSite)), false);
});
