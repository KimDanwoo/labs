import type { ConceptViz, TimelineMilestones, VizItem } from '@entities/question';

export type TimelineStatus = 'blank' | 'visible' | 'interactive';
export type FlowNodeState = 'done' | 'active' | 'todo';

export function flowNodeState(stepIndex: number, activeIndex: number): FlowNodeState {
  if (stepIndex < activeIndex) return 'done';
  return stepIndex === activeIndex ? 'active' : 'todo';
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

export function isNewItem(text: string, previous: readonly (string | VizItem)[] | undefined): boolean {
  if (!previous) return false;
  return !previous.some((item) => (typeof item === 'string' ? item : item.text) === text);
}
