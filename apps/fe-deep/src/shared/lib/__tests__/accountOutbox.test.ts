import {
  clearAccountStorage,
  enqueueAccountOp,
  listAccountOps,
  readWriteCount,
  removeStaleOps,
  writeGeneration,
} from '@shared/lib/accountOutbox';
import { activeOwnerId, parkOwner, scopedKey, setVerifiedOwner, storedOwnerId } from '@shared/lib/accountScope';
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
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true }, 5);
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: false }, 5);
  const ops = listAccountOps('user-a');
  assert.deepEqual(
    ops.map((op) => [op.seq, op.ownerId, op.generation, (op.payload as { isOn: boolean }).isOn]),
    [
      [1, 'user-a', 3, true],
      [2, 'user-a', 3, false],
    ],
  );
  assert.equal(readWriteCount('user-a'), 2);
  assert.equal(scopedKey('fe-deep-known'), 'fe-deep-known:user-a');
});

test('a write made before the first sync carries no generation', () => {
  setVerifiedOwner('user-a');
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true });
  assert.equal(listAccountOps('user-a')[0]?.generation, null);
});

test('only operations from the stale generation are dropped', () => {
  setVerifiedOwner('user-a');
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true });
  writeGeneration('user-a', 1);
  enqueueAccountOp('bookmark', { questionId: 'q-2', isOn: true });
  writeGeneration('user-a', 2);
  enqueueAccountOp('bookmark', { questionId: 'q-3', isOn: true });
  removeStaleOps('user-a', 1);
  assert.deepEqual(
    listAccountOps('user-a').map((op) => (op.payload as { questionId: string }).questionId),
    ['q-1', 'q-3'],
  );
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

test('a parked account keeps its unsent writes and is remembered for the next sign-in', () => {
  setVerifiedOwner('user-a');
  enqueueAccountOp('bookmark', { questionId: 'q-1', isOn: true });
  parkOwner();
  assert.equal(activeOwnerId(), null);
  assert.equal(scopedKey('fe-deep-known'), 'fe-deep-known');
  assert.equal(storedOwnerId(), 'user-a');
  assert.equal(listAccountOps('user-a').length, 1);
});
