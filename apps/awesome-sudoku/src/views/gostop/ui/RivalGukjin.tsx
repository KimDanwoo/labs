import { cn } from '@shared/lib/cn';
import { GUKJIN_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/choice.module.css';

export function RivalGukjin() {
  const { gukjin } = useGostopContext();
  const isPi = gukjin[SIDE.COMPUTER]?.isPi ?? false;
  if (!isPi) return null;

  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full bg-felt-well px-2 text-[12px] font-bold whitespace-nowrap text-felt-accent ring-1 ring-felt-accent/50',
        styles.flip,
      )}
    >
      {GUKJIN_COPY.rivalPi}
    </span>
  );
}
