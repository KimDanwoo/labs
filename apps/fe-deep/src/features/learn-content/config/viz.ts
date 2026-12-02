import type { TimelineKind, VizItemMark } from '@entities/question';

import type { FlowNodeState, StepPosition, TimelineStatus } from '@features/learn-content/lib/vizFrames';

export const VIZ_AUTOPLAY_MS = 2600;

export const VIZ_KEY_HINT = {
  label: '개념 그림. 왼쪽·오른쪽 화살표로 단계를 넘기고 스페이스로 자동 재생해요',
  shortcuts: 'ArrowLeft ArrowRight Space',
  visible: '← → 단계 · Space 재생',
} as const;

export const VIZ_MARK_CLASS: Record<VizItemMark, string> = {
  hot: 'border-primary bg-primary-subtle',
  new: 'border-success bg-success-subtle',
  changed: 'border-warning bg-warning-subtle',
  bad: 'border-error bg-error-subtle',
  dim: 'border-border opacity-40',
  empty: 'border-dashed border-border text-muted-foreground',
};

export const TIMELINE_KIND_CLASS: Record<TimelineKind, string> = {
  server: 'border-border bg-card',
  net: 'border-border bg-card',
  html: 'border-primary bg-primary-subtle',
  js: 'border-warning bg-warning-subtle',
  paint: 'border-error bg-error-subtle',
  ready: 'border-success bg-success-subtle',
};

export const TIMELINE_STATUS_LABEL: Record<TimelineStatus, { label: string; className: string }> = {
  blank: { label: '빈 화면', className: 'text-muted-foreground' },
  visible: { label: '보이지만 클릭 안 됨', className: 'text-warning' },
  interactive: { label: '클릭 가능', className: 'text-success' },
};

export const TIMELINE_MILESTONE_MARK = {
  visible: { label: '보이는 시점', className: 'border-warning' },
  interactive: { label: '클릭 가능 시점', className: 'border-success' },
} as const;

export const FLOW_NODE_CLASS: Record<FlowNodeState, string> = {
  done: 'border-primary/50 bg-primary-subtle/60 text-muted-foreground',
  active: 'border-primary bg-primary text-primary-foreground',
  todo: 'border-dashed border-border text-muted-foreground',
  skipped: 'border-dashed border-border text-muted-foreground opacity-60',
  skipping: 'border-dashed border-warning bg-warning-subtle text-foreground',
};

export const FLOW_SKIP_LINE_CLASS: Record<FlowNodeState, string | null> = {
  done: null,
  active: null,
  todo: null,
  skipped: 'bg-muted-foreground',
  skipping: 'bg-warning',
};

export const FLOW_SKIP_BADGE: Record<FlowNodeState, string | null> = {
  done: null,
  active: null,
  todo: null,
  skipped: 'bg-muted text-muted-foreground',
  skipping: 'bg-warning text-warning-foreground',
};

export const VIZ_DOT_CLASS: Record<StepPosition, string> = {
  done: 'w-1.5 bg-primary/50',
  active: 'w-4 bg-primary',
  todo: 'w-1.5 bg-border',
};
