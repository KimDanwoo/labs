import type { ReactNode } from 'react';

interface SettingLabelProps {
  children: ReactNode;
}

export function SettingLabel({ children }: SettingLabelProps) {
  return (
    <p aria-hidden="true" className="text-[12px] leading-4 font-bold break-keep text-text-tertiary">
      {children}
    </p>
  );
}
