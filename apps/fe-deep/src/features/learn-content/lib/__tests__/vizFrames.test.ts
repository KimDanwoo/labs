import type { ConceptViz } from '@entities/question';
import {
  currentSegment,
  enteringMessageStart,
  flowNodeState,
  timelineStatus,
  vizCaption,
  vizFrameCount,
} from '@features/learn-content/lib/vizFrames';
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

test('a skipped flow step reads as skipping when active and skipped once passed', () => {
  const layout = { label: 'Layout', caption: '건너뛰어요', skip: true };
  const paint = { label: 'Paint', caption: '그려요', skip: false };
  assert.equal(flowNodeState(layout, 1, 0), 'todo');
  assert.equal(flowNodeState(layout, 1, 1), 'skipping');
  assert.equal(flowNodeState(layout, 1, 2), 'skipped');
  assert.equal(flowNodeState(paint, 1, 0), 'todo');
  assert.equal(flowNodeState(paint, 1, 1), 'active');
  assert.equal(flowNodeState(paint, 1, 2), 'done');
});

test('the current segment is the one the playhead sits inside, ending exclusive', () => {
  const segments = [
    { label: '서버', start: 0, end: 30, kind: 'server' as const },
    { label: 'JS', start: 30, end: 80, kind: 'js' as const },
  ];
  assert.equal(currentSegment(segments, 0)?.label, '서버');
  assert.equal(currentSegment(segments, 30)?.label, 'JS');
  assert.equal(currentSegment(segments, 90), null);
});

test('only messages added since the shown frame enter, and none on first paint or going back', () => {
  assert.equal(enteringMessageStart(3, null), 3);
  assert.equal(enteringMessageStart(3, 1), 1);
  assert.equal(enteringMessageStart(1, 3), 1);
});
