import { companionsLabelOf } from '@views/gostop/lib/kibitz';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { CompanionSeats } from '@views/gostop/ui/CompanionSeats';
import { KibitzBubble } from '@views/gostop/ui/KibitzBubble';

export function GostopCompanions() {
  const { companions } = useGostopContext();
  if (companions.length === 0) return null;

  return (
    <span className="relative ml-auto inline-flex shrink-0 items-center lg:ml-0">
      <span className="sr-only">{companionsLabelOf(companions)}</span>
      <CompanionSeats />
      <KibitzBubble />
    </span>
  );
}
