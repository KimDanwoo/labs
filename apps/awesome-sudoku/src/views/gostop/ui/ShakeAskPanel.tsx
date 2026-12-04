import { useId, useRef, type KeyboardEvent } from 'react';
import { LuX } from 'react-icons/lu';

import { cn } from '@shared/lib/cn';
import { CircleButton } from '@shared/ui/circle-button';
import { SHAKE_ASK_COPY, SHAKE_COPY } from '@views/gostop/config/copy';
import { monthOf } from '@views/gostop/lib/cards';
import { focusHandCard } from '@views/gostop/lib/focus';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/choice.module.css';
import { ShakeAskActions } from '@views/gostop/ui/ShakeAskActions';
import { ShakeAskCards } from '@views/gostop/ui/ShakeAskCards';

interface ShakeAskPanelProps {
  card: number;
}

export function ShakeAskPanel({ card }: ShakeAskPanelProps) {
  const { cancelShake } = useGostopContext();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const noteId = useId();

  const handleCancel = () => {
    focusHandCard(panelRef.current, card);
    cancelShake();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    handleCancel();
  };

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={noteId}
      onKeyDown={handleKeyDown}
      className={cn(
        'absolute inset-x-1 bottom-full z-30 mb-1.5 grid gap-2 rounded-2xl bg-felt-pop/95 p-2.5 text-on-felt shadow-[0_10px_28px_rgb(0_0_0/0.5)] ring-1 ring-felt-accent/60 backdrop-blur-sm lg:inset-x-auto lg:left-1/2 lg:w-[360px] lg:-translate-x-1/2',
        styles.ask,
      )}
    >
      <div className="flex items-center gap-2.5">
        <ShakeAskCards card={card} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p id={titleId} className="text-[16px] leading-tight font-black tracking-[-0.02em] text-felt-accent">
            {`${monthOf(card)}${SHAKE_COPY.monthUnit} ${SHAKE_ASK_COPY.title}`}
          </p>
          <p id={noteId} className="text-[12px] leading-snug font-semibold text-on-felt/75 break-keep">
            {SHAKE_ASK_COPY.note}
          </p>
        </div>
        <CircleButton
          size="l"
          aria-label={SHAKE_ASK_COPY.cancel}
          onClick={handleCancel}
          className="-mt-1 -mr-1 self-start bg-on-felt/10 text-on-felt/75 hover:text-on-felt"
        >
          <LuX aria-hidden="true" />
        </CircleButton>
      </div>
      <ShakeAskActions />
    </div>
  );
}
