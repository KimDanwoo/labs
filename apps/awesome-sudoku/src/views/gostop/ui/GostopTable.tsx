import { cn } from '@shared/lib/cn';
import { GOSTOP_COPY } from '@views/gostop/config/copy';
import { useCardFlight } from '@views/gostop/model/hooks/useCardFlight';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { useTableShake } from '@views/gostop/model/hooks/useTableShake';
import styles from '@views/gostop/styles/table.module.css';
import { useRef, type ReactNode } from 'react';

interface GostopTableProps {
  children: ReactNode;
}

export function GostopTable({ children }: GostopTableProps) {
  const { step, flight, cutIn, isReducedMotion } = useGostopContext();
  const tableRef = useRef<HTMLElement>(null);
  useCardFlight(tableRef, step, flight);
  useTableShake(tableRef, cutIn, isReducedMotion);

  return (
    <div
      className={cn(
        'w-full [container-type:inline-size] fit-viewport:min-h-0 fit-viewport:flex-1 fit-viewport:pt-2 fit-viewport:[container-type:size]',
        styles.stage,
      )}
    >
      <section
        ref={tableRef}
        aria-label={GOSTOP_COPY.tableLabel}
        className={cn(
          'dark relative mx-auto grid w-full max-w-[600px] p-2.5 max-sm:p-1 lg:max-w-[720px] lg:p-4',
          styles.table,
        )}
      >
        {children}
      </section>
    </div>
  );
}
