import type { ConceptViz } from '@entities/question';
import { isNewItem, timelineStatus, vizCaption, vizFrameCount } from '@features/learn-content/lib/vizFrames';
import assert from 'node:assert/strict';
import test from 'node:test';

const FLOW: ConceptViz = {
  type: 'flow',
  steps: [
    { label: 'DNS', caption: 'IP 찾기', skip: false },
    { label: 'TCP', caption: '연결', skip: false },
  ],
};

const TIMELINE: ConceptViz = {
  type: 'timeline',
  note: '예시',
  rows: [],
  frames: [
    { at: 0, caption: '시작' },
    { at: 40, caption: '보임' },
    { at: 100, caption: '끝' },
  ],
};

test('a flow has one frame per step and the other pictures use their frames', () => {
  assert.equal(vizFrameCount(FLOW), 2);
  assert.equal(vizFrameCount(TIMELINE), 3);
  assert.equal(vizCaption(FLOW, 1), '연결');
  assert.equal(vizCaption(TIMELINE, 1), '보임');
  assert.equal(vizCaption(TIMELINE, 9), '');
});

test('a timeline row moves from blank to visible to interactive at its milestones', () => {
  const milestones = { visible_at: 40, interactive_at: 75 };
  assert.equal(timelineStatus(milestones, 0), 'blank');
  assert.equal(timelineStatus(milestones, 40), 'visible');
  assert.equal(timelineStatus(milestones, 75), 'interactive');
  assert.equal(timelineStatus(null, 50), null);
});

test('an item is new only when the previous frame did not have it', () => {
  assert.equal(isNewItem('A', undefined), false);
  assert.equal(isNewItem('A', ['A']), false);
  assert.equal(isNewItem('B', [{ text: 'A', mark: null }]), true);
});
