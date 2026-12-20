import type { KeyboardEvent, MouseEvent } from 'react';

import { cn } from '@shared/lib/cn';
import { HAND_CARD_BASE, HAND_CARD_STATE, HAND_SLOT } from '@views/gostop/config/cardStyle';
import { SIDE } from '@views/gostop/config/game';
import { focusNeighborCard, moveHandFocus } from '@views/gostop/lib/focus';
import { passLabelOf } from '@views/gostop/lib/shakeView';
import { handCardState } from '@views/gostop/lib/view';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/pass.module.css';
import { PassFace } from '@views/gostop/ui/PassFace';

interface PassCardProps {
  order: number;
}

export function PassCard({ order }: PassCardProps) {
  const { isMyTurn, passes, pass } = useGostopContext();
  const count = passes[SIDE.ME];
  const isLast = order === count - 1;

  const handlePass = (event: MouseEvent<HTMLButtonElement>) => {
    if (!isMyTurn) return;
    if (isLast) focusNeighborCard(event.currentTarget);
    pass();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => moveHandFocus(event);

  return (
    <li className={cn(HAND_SLOT, styles.enter)}>
      <button
        type="button"
        aria-disabled={!isMyTurn}
        aria-label={passLabelOf(count)}
        onClick={handlePass}
        onKeyDown={handleKeyDown}
        className={cn(HAND_CARD_BASE, HAND_CARD_STATE[handCardState(isMyTurn, false)])}
      >
        <PassFace />
      </button>
    </li>
  );
}
