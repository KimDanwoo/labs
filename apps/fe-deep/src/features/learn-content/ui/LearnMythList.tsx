import type { LearnMyth } from '@entities/question';

import { LearnSection } from '@features/learn-content/ui/LearnSection';

interface LearnMythListProps {
  myths: LearnMyth[];
}

export function LearnMythList({ myths }: LearnMythListProps) {
  return (
    <LearnSection title="흔한 오해">
      <ul className="space-y-2">
        {myths.map((myth) => (
          <li key={myth.wrong} className="rounded-lg border border-border/60 p-3 text-sm leading-relaxed">
            <p className="text-error">
              <span aria-hidden="true">✕ </span>
              {myth.wrong}
            </p>
            <p className="mt-1 text-muted-foreground">{myth.right}</p>
          </li>
        ))}
      </ul>
    </LearnSection>
  );
}
