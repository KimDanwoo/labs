import { cn } from '@shared/lib/cn';
import { PPUK_COPY } from '@views/gostop/config/copy';
import { isCarried, tableCarryLine, tableCarryOf } from '@views/gostop/lib/carryView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/result.module.css';

export function DeckCarry() {
  const { phase, carry, wallet } = useGostopContext();
  const shown = tableCarryOf(phase, carry, wallet);
  if (!isCarried(shown)) return null;

  return (
    <span
      key={shown}
      className={cn(
        'pointer-events-none absolute -top-3 -right-3.5 z-[5] grid rotate-[9deg] justify-items-center rounded-md border-2 border-white/85 bg-hwatu-red px-1 pt-0.5 pb-px leading-none text-white shadow-[0_3px_8px_rgb(0_0_0/0.45)] lg:-right-4',
        styles.stamp,
      )}
    >
      <span aria-hidden="true" className="text-[11px] font-bold tracking-[-0.02em]">
        {PPUK_COPY.carry}
      </span>
      <span aria-hidden="true" className="text-[15px] font-black tabular-nums">{`${PPUK_COPY.times}${shown}`}</span>
      <span className="sr-only">{tableCarryLine(phase, shown)}</span>
    </span>
  );
}
