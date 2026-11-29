import type { ReactNode } from 'react';

interface SceneBoxProps {
  children: ReactNode;
}

export function SceneBox({ children }: SceneBoxProps) {
  return (
    <section className="mt-3 grid gap-2.5 rounded-3xl bg-white/6 px-4 pt-3.5 pb-3 ring-1 ring-white/10 lg:px-6 lg:pt-5 lg:pb-4">
      {children}
    </section>
  );
}
