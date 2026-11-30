import { cn } from '@shared/lib/cn';
import { companionsLabelOf, seatsStyleOf } from '@views/gostop/lib/kibitz';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/kibitz.module.css';
import { CompanionSeats } from '@views/gostop/ui/CompanionSeats';

export function GostopCompanions() {
  const { companions } = useGostopContext();
  if (companions.length === 0) return null;

  return (
    <span style={seatsStyleOf(companions.length)} className={cn('ml-auto items-center lg:ml-0', styles.companions)}>
      <span className="sr-only">{companionsLabelOf(companions)}</span>
      <CompanionSeats />
    </span>
  );
}
