import type { ReactNode } from 'react';

interface LearnSectionProps {
  title: string;
  children: ReactNode;
}

export function LearnSection({ title, children }: LearnSectionProps) {
  return (
    <section className="space-y-3">
      <h3 className="text-base font-bold text-foreground">{title}</h3>
      {children}
    </section>
  );
}
