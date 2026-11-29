import { cn } from '@shared/lib/cn';
import { HAND_CARD_STATE, HAND_SLOT } from '@views/gostop/config/cardStyle';
import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/pass.module.css';
import { PassFace } from '@views/gostop/ui/PassFace';

export function PassGhost() {
  const { spentPass, isReducedMotion } = useGostopContext();
  const isMine = spentPass?.value === SIDE.ME;
  const shouldShow = isMine && !isReducedMotion;
  if (!shouldShow) return null;

  return (
    <li key={spentPass?.id} aria-hidden="true" className={cn(HAND_SLOT, styles.leave)}>
      <span className={cn('block', HAND_CARD_STATE.waiting)}>
        <PassFace />
      </span>
    </li>
  );
}
