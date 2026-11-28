import { LuBomb } from 'react-icons/lu';

import { cn } from '@shared/lib/cn';
import { GOSTOP_COPY, SHAKE_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/pass.module.css';

export function RivalPasses() {
  const { passes } = useGostopContext();
  const count = passes[SIDE.COMPUTER];
  if (count === 0) return null;

  return (
    <span
      key={count}
      className={cn(
        'absolute -top-1.5 left-0 z-10 lg:-top-1 inline-flex h-[18px] items-center gap-0.5 rounded-full bg-hwatu-red px-1.5 text-[12px] leading-none font-black text-white tabular-nums ring-1 ring-lemon/60 [&_svg]:size-3',
        styles.pop,
      )}
    >
      <LuBomb aria-hidden="true" />
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{`${SHAKE_COPY.rivalPasses} ${count}${GOSTOP_COPY.cardUnit}`}</span>
    </span>
  );
}
