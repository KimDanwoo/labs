import { toggleBookmark } from '@entities/bookmark';
import { getQuestionRecord } from '@entities/progress';
import { getSnapshot, subscribe, toggleQuestionKnown } from '@views/reference/model/store/questionActionsStore';
import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';

const BROWSER_GLOBALS = ['window', 'localStorage'];
const previous = BROWSER_GLOBALS.map((name) => ({
  name,
  descriptor: Object.getOwnPropertyDescriptor(globalThis, name),
}));
const storage = new Map<string, string>();
const storageListeners = new Set<() => void>();
const noop = () => undefined;

before(() => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      addEventListener: (type: string, listener: () => void) => {
        if (type === 'storage') storageListeners.add(listener);
      },
      removeEventListener: (type: string, listener: () => void) => {
        if (type === 'storage') storageListeners.delete(listener);
      },
    },
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  });
});

after(() => {
  for (const { name, descriptor } of previous) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else Reflect.deleteProperty(globalThis, name);
  }
});

beforeEach(() => storage.clear());

test('보는 컴포넌트가 있는 동안에는 같은 스냅샷을 돌려준다', () => {
  const leave = subscribe('q-stable', noop);
  assert.equal(getSnapshot('q-stable'), getSnapshot('q-stable'));
  leave();
});

test('다른 화면에서 북마크를 바꾸고 돌아오면 바뀐 값을 다시 읽는다', () => {
  const leave = subscribe('q-bookmark', noop);
  assert.equal(getSnapshot('q-bookmark').isBookmarked, false);
  leave();

  toggleBookmark('q-bookmark');

  const leaveAgain = subscribe('q-bookmark', noop);
  assert.equal(getSnapshot('q-bookmark').isBookmarked, true);
  leaveAgain();
});

test('알았어요를 누르면 저장소에 남고, 한 번 더 누르면 다시 모르는 질문이 된다', () => {
  const leave = subscribe('q-known', noop);
  toggleQuestionKnown('q-known');
  assert.equal(getSnapshot('q-known').isKnown, true);
  assert.equal(getQuestionRecord('q-known')?.is_known, true);

  toggleQuestionKnown('q-known');
  assert.equal(getSnapshot('q-known').isKnown, false);
  assert.equal(getQuestionRecord('q-known')?.is_known, false);
  leave();
});

test('다른 탭에서 저장하면 보고 있는 질문의 상태를 다시 읽는다', () => {
  let changes = 0;
  const leave = subscribe('q-other-tab', () => changes++);
  assert.equal(getSnapshot('q-other-tab').isKnown, false);

  const otherTabRecord = {
    question_id: 'q-other-tab',
    is_known: true,
    recheck_count: 0,
    next_check: '2099-01-01',
    last_reviewed: new Date().toISOString(),
  };
  storage.set(
    'fe-deep-known',
    JSON.stringify({ version: 1, questions: { 'q-other-tab': otherTabRecord }, activity: {} }),
  );
  storageListeners.forEach((listener) => listener());

  assert.equal(changes, 1);
  assert.equal(getSnapshot('q-other-tab').isKnown, true);
  leave();
  assert.equal(storageListeners.size, 0);
});
