import { moveVizPosition, VIZ_START, vizKeyAction } from '@features/learn-content/lib/vizPosition';
import assert from 'node:assert/strict';
import test from 'node:test';

const ON_FIGURE = { tagName: 'FIGURE', isContentEditable: false, hasModifier: false };

test('moving remembers the frame that was shown, clamps, and ignores staying put', () => {
  const jumped = moveVizPosition(VIZ_START, 3, 4);
  assert.deepEqual(jumped, { index: 3, previousIndex: 0 });
  assert.deepEqual(moveVizPosition(jumped, 9, 4), { index: 4, previousIndex: 3 });
  assert.deepEqual(moveVizPosition(jumped, -2, 4), { index: 0, previousIndex: 3 });
  assert.equal(moveVizPosition(jumped, 3, 4), jumped);
});

test('arrow keys and space map to player actions on the player itself', () => {
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: 'ArrowLeft' }), 'prev');
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: 'ArrowRight' }), 'next');
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: ' ' }), 'toggle');
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: 'Enter' }), null);
});

test('keys stay with fields, native button space, and modifier shortcuts', () => {
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: 'ArrowLeft', tagName: 'INPUT' }), null);
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: 'ArrowRight', isContentEditable: true }), null);
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: ' ', tagName: 'BUTTON' }), null);
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: 'ArrowRight', tagName: 'BUTTON' }), 'next');
  assert.equal(vizKeyAction({ ...ON_FIGURE, key: 'ArrowLeft', hasModifier: true }), null);
});
