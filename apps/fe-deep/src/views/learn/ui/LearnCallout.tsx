import type { ReactNode } from 'react';

import { cn } from '@shared/lib/cn';

interface LearnCalloutProps {
  titleId: string;
  className?: string;
  children: ReactNode;
}

export function LearnCallout({ titleId, className, children }: LearnCalloutProps) {
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'mb-6 flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary-subtle px-4 py-3 sm:flex-row sm:items-center',
        className,
      )}
    >
      {children}
    </section>
  );
}
