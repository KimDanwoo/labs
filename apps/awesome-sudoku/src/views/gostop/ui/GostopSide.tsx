import type { ReactNode } from 'react';

interface GostopSideProps {
  children: ReactNode;
}

export function GostopSide({ children }: GostopSideProps) {
  return (
    <div className="grid content-start gap-3 max-lg:hidden short-landscape:grid lg:max-h-full lg:overflow-y-auto lg:overscroll-contain">
      {children}
    </div>
  );
}
