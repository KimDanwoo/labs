import { cn } from '@shared/lib/cn';
import { stampDelay } from '@views/gostop/lib/countUp';
import { shakeTagOf } from '@views/gostop/lib/shakeView';
import styles from '@views/gostop/styles/result.module.css';

interface ShakeStampProps {
  count: number;
}

export function ShakeStamp({ count }: ShakeStampProps) {
  const tag = shakeTagOf(count);
  if (!tag) return null;

  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 rotate-2 items-center rounded-md border-2 border-hwatu-red bg-hwatu-red px-1.5 text-[12px] leading-none font-black whitespace-nowrap text-white',
        styles.stamp,
      )}
      style={{ animationDelay: `${stampDelay(0)}ms` }}
    >
      {tag.label}
    </span>
  );
}
