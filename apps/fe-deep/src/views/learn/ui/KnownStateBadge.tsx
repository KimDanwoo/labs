import type { KnownState } from '@entities/progress';
import { Badge } from '@shared/ui/Badge';

import { KNOWN_STATE_BADGE } from '@views/learn/config/knownStateBadge';

interface KnownStateBadgeProps {
  state: KnownState;
}

export function KnownStateBadge({ state }: KnownStateBadgeProps) {
  const { label, variant } = KNOWN_STATE_BADGE[state];

  return (
    <Badge variant={variant} className="shrink-0 text-xs">
      {label}
    </Badge>
  );
}
