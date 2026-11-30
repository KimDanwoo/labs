import { cn } from '@shared/lib/cn';
import { SHAKE_ASK_COPY } from '@views/gostop/config/copy';
import { shakeCardsOf } from '@views/gostop/lib/shakeView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/choice.module.css';
import { HwatuCard } from '@views/gostop/ui/HwatuCard';

interface ShakeAskCardsProps {
  card: number;
}

export function ShakeAskCards({ card }: ShakeAskCardsProps) {
  const { myHand } = useGostopContext();

  return (
    <ul aria-label={SHAKE_ASK_COPY.cards} className="flex shrink-0 -space-x-2.5">
      {shakeCardsOf(myHand, card).map((id) => (
        <li key={id} className={cn('w-9 shrink-0 lg:w-10', styles.askCard)}>
          <HwatuCard id={id} isMini className="rounded-[4px] shadow-[0_2px_6px_rgb(0_0_0/0.5)]" />
        </li>
      ))}
    </ul>
  );
}
