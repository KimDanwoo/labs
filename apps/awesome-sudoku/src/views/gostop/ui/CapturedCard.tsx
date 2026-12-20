import { cn } from '@shared/lib/cn';
import { flightKeyOf } from '@views/gostop/lib/gukjinView';
import styles from '@views/gostop/styles/table.module.css';
import { HwatuCard } from '@views/gostop/ui/HwatuCard';

interface CapturedCardProps {
  id: number;
}

export function CapturedCard({ id }: CapturedCardProps) {
  return (
    <li className={cn('relative min-w-0 shrink grow-0 last:shrink-0', styles.pileSlot)}>
      <div data-card={flightKeyOf(id)} className={cn('absolute top-0 left-0', styles.pileCard)}>
        <HwatuCard id={id} isMini className="rounded-[3px] shadow-[0_1px_3px_rgb(0_0_0/0.5)]" />
      </div>
    </li>
  );
}
