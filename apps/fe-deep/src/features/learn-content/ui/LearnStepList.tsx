import type { LearnStep } from '@entities/question';

import { LearnSection } from '@features/learn-content/ui/LearnSection';

interface LearnStepListProps {
  steps: LearnStep[];
}

export function LearnStepList({ steps }: LearnStepListProps) {
  return (
    <LearnSection title="단계별로">
      <ol className="space-y-3">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold tabular-nums text-primary">
              {index + 1}
            </span>
            <div className="text-sm leading-relaxed">
              <p className="font-semibold">{step.title}</p>
              <p className="text-muted-foreground">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </LearnSection>
  );
}
