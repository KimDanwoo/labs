import { cn } from '@shared/lib/cn';
import { SHAKE_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/pass.module.css';
import { HwatuCard } from '@views/gostop/ui/HwatuCard';

export function RivalShown() {
  const { shownLead } = useGostopContext();
  const isRival = shownLead?.value.side === SIDE.COMPUTER;
  if (!isRival) return null;

  return (
    <figure
      key={shownLead?.id}
      className={cn(
        'pointer-events-none absolute top-full left-0 z-30 mt-12 grid lg:mt-1 gap-1 rounded-xl bg-felt-pop/95 p-1.5 shadow-[0_8px_20px_rgb(0_0_0/0.45)] ring-1 ring-felt-accent/50',
        styles.fanIn,
      )}
    >
      <figcaption className="text-[12px] leading-none font-black text-felt-accent">{SHAKE_COPY.label}</figcaption>
      <span className={cn('flex gap-1', styles.fan)}>
        {shownLead?.value.cards.map((id) => (
          <HwatuCard key={id} id={id} isMini className="w-[34px] lg:w-[44px]" />
        ))}
      </span>
    </figure>
  );
}
