import { cn } from '@shared/lib/cn';

import { HAVRUTA_ROLE_LABEL } from '@features/havruta/config/havruta';
import { HAVRUTA_BUBBLE_CLASS, HAVRUTA_ENTER_CLASS } from '@features/havruta/config/havrutaUi';
import { HavrutaTypingDots } from '@features/havruta/ui/HavrutaTypingDots';

export function HavrutaThinking() {
  return (
    <div className={cn('flex justify-start', HAVRUTA_ENTER_CLASS)}>
      <div className={HAVRUTA_BUBBLE_CLASS.partner}>
        <p className="mb-1 text-[11px] font-semibold text-muted-foreground">{HAVRUTA_ROLE_LABEL.partner}</p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          생각하는 중
          <HavrutaTypingDots />
        </p>
      </div>
    </div>
  );
}
