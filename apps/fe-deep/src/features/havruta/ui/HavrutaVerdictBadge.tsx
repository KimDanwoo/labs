import { Badge } from '@shared/ui/Badge';

import { HAVRUTA_UNKNOWN_VERDICT_COPY, HAVRUTA_VERDICT_COPY } from '@features/havruta/config/havrutaUi';
import type { HavrutaVerdict } from '@features/havruta/model/types/havruta';

interface HavrutaVerdictBadgeProps {
  verdict: HavrutaVerdict | null;
}

export function HavrutaVerdictBadge({ verdict }: HavrutaVerdictBadgeProps) {
  const copy = verdict ? HAVRUTA_VERDICT_COPY[verdict] : HAVRUTA_UNKNOWN_VERDICT_COPY;
  return <Badge variant={copy.tone}>{copy.label}</Badge>;
}
