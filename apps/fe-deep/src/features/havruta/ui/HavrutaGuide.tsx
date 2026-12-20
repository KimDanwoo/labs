import { ChevronRight } from 'lucide-react';

import { HAVRUTA_STEPS } from '@features/havruta/config/havrutaUi';

export function HavrutaGuide() {
  return (
    <ol
      aria-label="하브루타 진행 순서"
      className="flex shrink-0 items-center gap-0.5 overflow-x-auto text-[11px] text-muted-foreground [scrollbar-width:none]"
    >
      {HAVRUTA_STEPS.map((step, index) => (
        <li key={step} className="flex shrink-0 items-center gap-0.5">
          {index > 0 && <ChevronRight aria-hidden className="size-3 opacity-50" />}
          <span className="rounded-full border border-border/60 px-1.5 py-px">{step}</span>
        </li>
      ))}
    </ol>
  );
}
