import type { ReactNode } from 'react';

interface OptionRowProps {
  label: ReactNode;
  hint: string;
  children: ReactNode;
}

export function OptionRow({ label, hint, children }: OptionRowProps) {
  return (
    <div className="option-row">
      <span className="option-label">{label}</span>
      <span className="option-hint label">{hint}</span>
      <div className="option-controls">{children}</div>
    </div>
  );
}
