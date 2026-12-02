import type { ComponentProps } from 'react';

import { cn } from '@shared/lib/cn';

export function ChatComposer({ className, ...props }: ComponentProps<'form'>) {
  return (
    <form
      className={cn(
        'shrink-0 rounded-xl border border-border/60 bg-background transition-colors focus-within:border-primary/50 focus-within:ring-[3px] focus-within:ring-ring/50',
        className,
      )}
      {...props}
    />
  );
}

export function ChatComposerInput({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'block w-full resize-none bg-transparent px-3 pt-3 text-base leading-relaxed outline-none placeholder:text-muted-foreground/60 sm:text-sm',
        className,
      )}
      {...props}
    />
  );
}
