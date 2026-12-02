import { cn } from '@shared/lib/cn';

import { HAVRUTA_ENTER_CLASS } from '@features/havruta/config/havrutaUi';
import { HavrutaTypingDots } from '@features/havruta/ui/HavrutaTypingDots';

export function HavrutaSummaryPending() {
  return (
    <div className={cn('shrink-0 rounded-xl border border-dashed border-border/70 px-4 py-3', HAVRUTA_ENTER_CLASS)}>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        짝이 대화를 돌아보며 정리하고 있어요
        <HavrutaTypingDots />
      </p>
    </div>
  );
}
