import type { ReactNode } from 'react';

interface GostopSideProps {
  children: ReactNode;
}

export function GostopSide({ children }: GostopSideProps) {
  return (
    <div className="grid content-start gap-3 max-lg:hidden short-landscape:grid">
      {children}
    </div>
  );
}
