import type { TimelineKind, VizItemMark } from '@entities/question';

import type { TimelineStatus } from '@features/learn-content/lib/vizFrames';

export const VIZ_AUTOPLAY_MS = 2600;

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
