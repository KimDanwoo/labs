import type { ReactNode } from 'react';

interface SettingNoteProps {
  children: ReactNode;
}

export function SettingNote({ children }: SettingNoteProps) {
  return (
    <p className="col-start-2 flex min-h-4 items-center gap-1 text-[13px] leading-4 text-text-secondary [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-text-tertiary">
      {children}
    </p>
  );
}
