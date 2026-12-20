import { cardPositionSearch, parseCardPosition } from '@views/learn/lib/cardPosition';
import assert from 'node:assert/strict';
import test from 'node:test';

const WITH_LEARN = { stepCount: 3, hasLearn: true };
const WITHOUT_LEARN = { stepCount: 3, hasLearn: false };

test('an empty query starts at the first step in its initial stage', () => {
  assert.deepEqual(parseCardPosition('', WITH_LEARN), { stepIndex: 0, stage: 'guess', isFlipped: false });
  assert.deepEqual(parseCardPosition('', WITHOUT_LEARN), { stepIndex: 0, stage: 'recall', isFlipped: false });
});

test('a written position reads back as the same position', () => {
  const positions = [
    { stepIndex: 0, stage: 'study', isFlipped: false },
    { stepIndex: 0, stage: 'recall', isFlipped: true },
    { stepIndex: 2, stage: 'recall', isFlipped: true },
  ] as const;
  positions.forEach((position) => {
    assert.deepEqual(parseCardPosition(cardPositionSearch(position, true), WITH_LEARN), position);
  });
});

test('the default position writes no query', () => {
  assert.equal(cardPositionSearch({ stepIndex: 0, stage: 'guess', isFlipped: false }, true), '');
  assert.equal(cardPositionSearch({ stepIndex: 0, stage: 'recall', isFlipped: false }, false), '');
});

test('invalid or out of range values fall back to the initial position', () => {
  assert.deepEqual(parseCardPosition('?step=9&stage=hack&flip=yes', WITH_LEARN), {
    stepIndex: 0,
    stage: 'guess',
    isFlipped: false,
  });
  assert.equal(parseCardPosition('?step=-1', WITH_LEARN).stepIndex, 0);
  assert.equal(parseCardPosition('?step=1.5', WITH_LEARN).stepIndex, 0);
});

test('learn stages only apply to the first step of a question with learn content', () => {
  assert.equal(parseCardPosition('?stage=study', WITHOUT_LEARN).stage, 'recall');
  assert.equal(parseCardPosition('?step=1&stage=study', WITH_LEARN).stage, 'recall');
});

test('the answer is only shown in the recall stage', () => {
  assert.equal(parseCardPosition('?stage=study&flip=1', WITH_LEARN).isFlipped, false);
});
