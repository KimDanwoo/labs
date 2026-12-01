import {
  clearAccountStorage,
  enqueueAccountOp,
  listAccountOps,
  readWriteCount,
  writeGeneration,
} from '@shared/lib/accountOutbox';
import { scopedKey, setVerifiedOwner } from '@shared/lib/accountScope';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

const store = new Map<string, string>();
const memoryStorage = {
  get length() {
    return store.size;
  },
  key: (index: number) => [...store.keys()][index] ?? null,
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => void store.set(key, value),
  removeItem: (key: string) => void store.delete(key),
  clear: () => store.clear(),
};
Object.assign(globalThis, {
  localStorage: memoryStorage,
  window: { dispatchEvent: () => true, addEventListener: () => undefined, removeEventListener: () => undefined },
});

beforeEach(() => {
  store.clear();
  setVerifiedOwner(null);
});

test('a guest write is not queued for the server', () => {
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true });
  assert.deepEqual(listAccountOps('user-a'), []);
  assert.equal(scopedKey('fe-deep-known'), 'fe-deep-known');
});

test('signed-in writes are queued in order with the owner and generation they were made under', () => {
  setVerifiedOwner('user-a');
  writeGeneration('user-a', 3);
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true }, 2);
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: false }, 1);
  const ops = listAccountOps('user-a');
  assert.deepEqual(
    ops.map((op) => [op.createdAt, op.ownerId, op.generation]),
    [
      [1, 'user-a', 3],
      [2, 'user-a', 3],
    ],
  );
  assert.equal(readWriteCount('user-a'), 2);
  assert.equal(scopedKey('fe-deep-known'), 'fe-deep-known:user-a');
});

test('a corrupt queued entry is dropped instead of blocking the queue', () => {
  setVerifiedOwner('user-a');
  store.set('fe-deep-op:user-a:000000000000000:broken', '{not json');
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true }, 5);
  assert.equal(listAccountOps('user-a').length, 1);
  assert.equal(store.has('fe-deep-op:user-a:000000000000000:broken'), false);
});

test('forgetting an account removes only that account data', () => {
  setVerifiedOwner('user-a');
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true });
  store.set('fe-deep-known:user-a', '{}');
  store.set('fe-deep-known:user-b', '{}');
  store.set('fe-deep-known', '{}');
  clearAccountStorage('user-a');
  assert.deepEqual([...store.keys()].sort(), ['fe-deep-account', 'fe-deep-known', 'fe-deep-known:user-b']);
});
