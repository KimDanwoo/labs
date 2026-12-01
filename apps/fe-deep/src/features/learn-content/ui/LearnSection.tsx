import type { ReactNode } from 'react';

interface LearnSectionProps {
  title: string;
  children: ReactNode;
}

export function LearnSection({ title, children }: LearnSectionProps) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-normal text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}
