import type { ReactNode } from 'react';

interface SettingRowProps {
  children: ReactNode;
}

export function SettingRow({ children }: SettingRowProps) {
  return <div className="grid grid-cols-[min-content_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1">{children}</div>;
}
