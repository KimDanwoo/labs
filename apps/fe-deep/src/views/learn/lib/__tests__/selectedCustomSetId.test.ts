import type { CustomSet } from '@entities/custom-set';
import { selectedCustomSetId } from '@views/learn/lib/selectedCustomSetId';
import assert from 'node:assert/strict';
import test from 'node:test';

const set = (id: string): CustomSet => ({ id, name: id, question_ids: ['q-1'], updated_at: '' });

test('the requested set is used when it still exists', () => {
  assert.equal(selectedCustomSetId([set('a'), set('b')], 'b'), 'b');
});

test('without a valid request the most recent set (first in the list) is used', () => {
  assert.equal(selectedCustomSetId([set('a'), set('b')], null), 'a');
  assert.equal(selectedCustomSetId([set('a'), set('b')], 'deleted'), 'a');
});

test('with no saved sets nothing is selected', () => {
  assert.equal(selectedCustomSetId([], 'a'), null);
});
