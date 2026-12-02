import { cardKnownState } from '@views/learn/lib/cardKnownState';
import assert from 'node:assert/strict';
import test from 'node:test';

test('an untouched card shows its stored state whatever the check says', () => {
  assert.equal(cardKnownState('unseen', false, false), 'unseen');
  assert.equal(cardKnownState('recheck', false, false), 'recheck');
  assert.equal(cardKnownState('known', true, false), 'known');
});

test('once the check is touched the card shows what the next step will record', () => {
  assert.equal(cardKnownState('unseen', true, true), 'known');
  assert.equal(cardKnownState('known', false, true), 'unknown');
  assert.equal(cardKnownState('recheck', true, true), 'known');
});
