import { cn } from '@shared/lib/cn';
import { HAND_LIST } from '@views/gostop/config/cardStyle';
import { GOSTOP_COPY } from '@views/gostop/config/copy';
import { sortByMonth } from '@views/gostop/lib/view';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { useHandFocus } from '@views/gostop/model/hooks/useHandFocus';
import styles from '@views/gostop/styles/table.module.css';
import { HandBonusCue } from '@views/gostop/ui/HandBonusCue';
import { HandCard } from '@views/gostop/ui/HandCard';
import { HandPasses } from '@views/gostop/ui/HandPasses';
import { HandTurnCue } from '@views/gostop/ui/HandTurnCue';
import { ShakeAsk } from '@views/gostop/ui/ShakeAsk';

export function GostopHand() {
  const { myHand } = useGostopContext();
  const listRef = useHandFocus();

  return (
    <section aria-label={GOSTOP_COPY.handLabel} className={cn('relative [grid-area:hand]', styles.hand)}>
      <HandTurnCue />
      <HandBonusCue />
      <ShakeAsk />
      <ul ref={listRef} className={cn(HAND_LIST, styles.handList)}>
        {sortByMonth(myHand).map((id) => (
          <HandCard key={id} id={id} />
        ))}
        <HandPasses />
      </ul>
    </section>
  );
}
