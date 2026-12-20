import type { KeyboardEvent, MouseEvent } from 'react';

import { cn } from '@shared/lib/cn';
import { HAND_CARD_BASE, HAND_CARD_STATE, HAND_SLOT } from '@views/gostop/config/cardStyle';
import { isBonus } from '@views/gostop/lib/cards';
import { focusNeighborCard, isKeyboardClick, moveHandFocus } from '@views/gostop/lib/focus';
import { isShakeAsked, isShownMine } from '@views/gostop/lib/shakeView';
import { handCardState } from '@views/gostop/lib/view';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/pass.module.css';
import { HandCardHint } from '@views/gostop/ui/HandCardHint';
import { HwatuCard } from '@views/gostop/ui/HwatuCard';

interface HandCardProps {
  id: number;
}

export function HandCard({ id }: HandCardProps) {
  const { isMyTurn, matchable, shakable, shakeAsk, shownLead, play, requestHandFocus } = useGostopContext();
  const state = handCardState(isMyTurn, matchable.has(id), isBonus(id));
  const isBonusReady = state === 'bonus';
  const isShakable = isMyTurn && shakable.has(id);
  const isShown = isShownMine(shownLead?.value ?? null, id) || isShakeAsked(shakeAsk, id);

  const handlePlay = (event: MouseEvent<HTMLButtonElement>) => {
    if (!isMyTurn) return;
    play(id);
    if (isShakable) return;
    focusNeighborCard(event.currentTarget);
    if (isKeyboardClick(event)) requestHandFocus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => moveHandFocus(event);

  return (
    <li data-card={id} className={cn(HAND_SLOT, isShown && styles.shownRing)}>
      <button
        type="button"
        aria-disabled={!isMyTurn}
        aria-haspopup={isShakable ? 'dialog' : undefined}
        onClick={handlePlay}
        onKeyDown={handleKeyDown}
        className={cn(
          HAND_CARD_BASE,
          HAND_CARD_STATE[state],
          isShown && styles.tremble,
          isBonusReady && styles.bonusGlow,
        )}
      >
        <HwatuCard id={id} className="shadow-[0_4px_10px_rgb(0_0_0/0.45)]" />
        <HandCardHint state={state} isShakable={isShakable} />
      </button>
    </li>
  );
}
