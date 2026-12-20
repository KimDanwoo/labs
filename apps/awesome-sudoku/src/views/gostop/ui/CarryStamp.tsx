import { cn } from '@shared/lib/cn';
import { carryLabelOf, isCarried } from '@views/gostop/lib/carryView';
import { stampDelay } from '@views/gostop/lib/countUp';
import styles from '@views/gostop/styles/result.module.css';

interface CarryStampProps {
  carry: number;
  order?: number;
}

export function CarryStamp({ carry, order = 0 }: CarryStampProps) {
  if (!isCarried(carry)) return null;

  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 rotate-2 items-center rounded-md border-2 border-dashed border-hwatu-red px-1.5 text-[12px] leading-none font-black whitespace-nowrap text-hwatu-red',
        styles.stamp,
      )}
      style={{ animationDelay: `${stampDelay(order)}ms` }}
    >
      {carryLabelOf(carry)}
    </span>
  );
}
