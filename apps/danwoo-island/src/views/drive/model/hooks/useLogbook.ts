import { type KeyboardEvent, useState } from 'react';

import { LOGBOOK_KEYS, LOGBOOK_PAGES } from '@views/drive/config/logbook';

interface Logbook {
  readonly index: number;
  readonly isFirst: boolean;
  readonly isLast: boolean;
  readonly turn: (step: number) => void;
  readonly handleKeyDown: (event: KeyboardEvent) => void;
}

const LAST_INDEX = LOGBOOK_PAGES.length - 1;

function isTurnKey(key: string): key is keyof typeof LOGBOOK_KEYS {
  return key in LOGBOOK_KEYS;
}

export function useLogbook(): Logbook {
  const [index, setIndex] = useState(0);
  const turn = (step: number): void => setIndex((current) => Math.min(LAST_INDEX, Math.max(0, current + step)));
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (!isTurnKey(event.key)) return;
    event.preventDefault();
    turn(LOGBOOK_KEYS[event.key]);
  };
  return { index, isFirst: index === 0, isLast: index === LAST_INDEX, turn, handleKeyDown };
}
