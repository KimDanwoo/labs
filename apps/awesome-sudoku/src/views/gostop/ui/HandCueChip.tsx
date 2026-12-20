import type { ReactNode } from 'react';

import { cn } from '@shared/lib/cn';

interface HandCueChipProps {
  className?: string;
  children: ReactNode;
}

export function HandCueChip({ className, children }: HandCueChipProps) {
  return (
    <p
      className={cn(
        'pointer-events-none absolute top-0 left-1/2 z-20 inline-flex h-6 -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full bg-felt-pop px-2.5 text-[12px] font-bold whitespace-nowrap text-on-felt/90 shadow-[0_4px_10px_rgb(0_0_0/0.4)] ring-1 ring-on-felt/20 [&_svg]:size-3.5 [&_svg]:text-felt-accent',
        className,
      )}
    >
      {children}
    </p>
  );
}
