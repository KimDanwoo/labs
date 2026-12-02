import { ChevronRight } from 'lucide-react';

import { HAVRUTA_STEPS } from '@features/havruta/config/havrutaUi';

export function HavrutaGuide() {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        짝이 묻고 내가 설명해요. 서로 반문하고 역할을 바꿔 본 뒤 정리하기로 마무리해요.
      </p>
      <ol aria-label="하브루타 진행 순서" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        {HAVRUTA_STEPS.map((step, index) => (
          <li key={step} className="flex items-center gap-1">
            {index > 0 && <ChevronRight aria-hidden className="size-3 opacity-50" />}
            <span className="rounded-full border border-border/60 px-2 py-0.5">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
