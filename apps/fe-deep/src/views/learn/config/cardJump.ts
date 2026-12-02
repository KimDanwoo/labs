import type { KnownState } from '@entities/progress';
import type { BadgeVariant } from '@shared/ui/Badge';

interface CardJumpBadge {
  label: string;
  variant: BadgeVariant;
}

export const CARD_JUMP_BADGE: Record<KnownState, CardJumpBadge | null> = {
  unseen: { label: 'NEW', variant: 'secondary' },
  unknown: null,
  known: { label: '알았어요', variant: 'outline' },
  recheck: { label: '재확인', variant: 'outline' },
};

export const CARD_JUMP_SHEET_CLASS =
  'max-h-[70dvh] gap-0 rounded-t-2xl sm:mx-auto sm:max-w-lg sm:border-x motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none';
