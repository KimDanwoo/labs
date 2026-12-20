import type { ComponentProps, KeyboardEvent } from 'react';

import { keyToPosition } from '@shared/lib/rovingIndex';

export function PillTabList(props: Omit<ComponentProps<'div'>, 'role' | 'onKeyDown'>) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const next = keyToPosition(
      event.key,
      tabs.findIndex((tab) => tab === event.target),
      tabs.length,
    );
    if (next === null) return;
    event.preventDefault();
    tabs[next]?.focus();
  };

  return <div {...props} role="tablist" onKeyDown={handleKeyDown} />;
}
