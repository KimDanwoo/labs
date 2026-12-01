import { gradeOrder } from '@views/learn/lib/gradeOrder';
import assert from 'node:assert/strict';
import test from 'node:test';

const ANSWER = ['SYN', 'SYN-ACK', 'ACK'];

test('an order is pending until every item is picked', () => {
  assert.equal(gradeOrder([], ANSWER), 'pending');
  assert.equal(gradeOrder(['SYN', 'SYN-ACK'], ANSWER), 'pending');
});

test('an order is correct only when every item sits in its written place', () => {
  assert.equal(gradeOrder(['SYN', 'SYN-ACK', 'ACK'], ANSWER), 'correct');
  assert.equal(gradeOrder(['SYN', 'ACK', 'SYN-ACK'], ANSWER), 'wrong');
});
