import type { KnownState } from '@entities/progress';
import type { BadgeVariant } from '@shared/ui/Badge';

interface KnownStateBadgeStyle {
  label: string;
  variant: BadgeVariant;
}

export const KNOWN_STATE_BADGE: Record<KnownState, KnownStateBadgeStyle> = {
  unseen: { label: 'NEW', variant: 'secondary' },
  unknown: { label: '모름', variant: 'error' },
  recheck: { label: '재확인', variant: 'warning' },
  known: { label: '알았어요', variant: 'success' },
};
