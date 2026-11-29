import type { ComponentProps } from 'react';
import { LuCheck } from 'react-icons/lu';

import { PillTab } from '@shared/ui/pill-tab';

export function SettingTab({ children, ...props }: Omit<ComponentProps<typeof PillTab>, 'className'>) {
  return (
    <PillTab
      {...props}
      className="relative h-11 justify-center px-0.5 text-[13px] aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:active:scale-100 [&_svg]:absolute [&_svg]:top-1 [&_svg]:left-1/2 [&_svg]:hidden [&_svg]:size-2.5 [&_svg]:-translate-x-1/2 aria-selected:[&_svg]:block aria-selected:[&_svg]:animate-pop-in"
    >
      <LuCheck aria-hidden="true" strokeWidth={4} />
      {children}
    </PillTab>
  );
}
