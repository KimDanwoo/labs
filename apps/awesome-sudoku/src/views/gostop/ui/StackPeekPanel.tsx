import type { CSSProperties } from 'react';

import { PEEK_EMPTY_IDS } from '@views/gostop/config/stackPeek';
import { peekAnchorOf, peekCardOffset, peekCardsLabel } from '@views/gostop/lib/stackPeek';
import { useStackPeekContext } from '@views/gostop/model/hooks/useStackPeekContext';
import styles from '@views/gostop/styles/stackPeek.module.css';
import { HwatuCard } from '@views/gostop/ui/HwatuCard';

export function StackPeekPanel() {
  const { panelId, openMonth, shown } = useStackPeekContext();
  const isOpen = openMonth !== null;
  const ids = shown?.ids ?? PEEK_EMPTY_IDS;
  const anchor = peekAnchorOf(shown?.month);
  const announcement = isOpen ? peekCardsLabel(openMonth, ids) : '';

  return (
    <li id={panelId} className={styles.layer}>
      <div aria-hidden="true" data-open={isOpen} data-row={anchor.row} data-side={anchor.side} className={styles.fan}>
        {ids.map((id, index) => (
          <span
            key={id}
            className={styles.card}
            style={{ '--peek-offset': peekCardOffset(index, ids.length) } as CSSProperties}
          >
            <HwatuCard id={id} />
          </span>
        ))}
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </li>
  );
}
