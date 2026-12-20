import { toggledKnownStates } from '@views/learn/lib/toggledKnownStates';
import assert from 'node:assert/strict';
import test from 'node:test';

test('a state is added when it is off and removed when it is on', () => {
  assert.deepEqual(toggledKnownStates(['unseen'], 'known'), ['unseen', 'known']);
  assert.deepEqual(toggledKnownStates(['unseen', 'known'], 'unseen'), ['known']);
});

test('the last picked state stays on so the study never starts empty', () => {
  assert.deepEqual(toggledKnownStates(['unknown'], 'unknown'), ['unknown']);
});
