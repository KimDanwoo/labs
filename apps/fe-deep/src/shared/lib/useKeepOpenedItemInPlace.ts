import { useRef } from 'react';

import { keepAccordionItemInPlace } from '@shared/lib/keepAccordionItemInPlace';

export function useKeepOpenedItemInPlace() {
  const rootRef = useRef<HTMLDivElement>(null);

  const handleValueChange = (value: string) => {
    const root = rootRef.current;
    if (!root) return;

    const openedItem = root.querySelector(`[data-accordion-value="${CSS.escape(value)}"]`);
    if (!openedItem) return;

    keepAccordionItemInPlace(openedItem, root);
  };

  return { rootRef, handleValueChange };
}
