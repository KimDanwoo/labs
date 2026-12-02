import type { ConceptViz, FlowStep, TimelineMilestones, TimelineSegment, VizItem } from '@entities/question';

export type TimelineStatus = 'blank' | 'visible' | 'interactive';
export type TimelineMilestoneKind = Exclude<TimelineStatus, 'blank'>;
export type StepPosition = 'done' | 'active' | 'todo';
export type FlowNodeState = StepPosition | 'skipped' | 'skipping';

const SKIPPED_STATE: Record<StepPosition, FlowNodeState> = {
  done: 'skipped',
  active: 'skipping',
  todo: 'todo',
};

export function stepPosition(stepIndex: number, activeIndex: number): StepPosition {
  if (stepIndex < activeIndex) return 'done';
  return stepIndex === activeIndex ? 'active' : 'todo';
}

export function flowNodeState(step: FlowStep, stepIndex: number, activeIndex: number): FlowNodeState {
  const position = stepPosition(stepIndex, activeIndex);
  return step.skip ? SKIPPED_STATE[position] : position;
}

export function vizFrameCount(viz: ConceptViz): number {
  return viz.type === 'flow' ? viz.steps.length : viz.frames.length;
}

export function vizCaption(viz: ConceptViz, index: number): string {
  const frame = viz.type === 'flow' ? viz.steps[index] : viz.frames[index];
  return frame?.caption ?? '';
}

export function timelineStatus(milestones: TimelineMilestones | null, at: number): TimelineStatus | null {
  if (!milestones) return null;
  if (at < milestones.visible_at) return 'blank';
  if (at < milestones.interactive_at) return 'visible';
  return 'interactive';
}

export function timelineMilestoneMarks(
  milestones: TimelineMilestones | null,
): { kind: TimelineMilestoneKind; at: number }[] {
  if (!milestones) return [];
  return [
    { kind: 'visible', at: milestones.visible_at },
    { kind: 'interactive', at: milestones.interactive_at },
  ];
}

export function currentSegment(segments: readonly TimelineSegment[], at: number): TimelineSegment | null {
  return segments.find((segment) => segment.start <= at && at < segment.end) ?? null;
}

export function enteringMessageStart(messageCount: number, previousCount: number | null): number {
  if (previousCount === null) return messageCount;
  return Math.min(previousCount, messageCount);
}

export function isNewItem(text: string, previous: readonly (string | VizItem)[] | undefined): boolean {
  if (!previous) return false;
  return !previous.some((item) => (typeof item === 'string' ? item : item.text) === text);
}
