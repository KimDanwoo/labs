import { cn } from '@shared/lib/cn';
import type { CardKind } from '@views/gostop/model/types/gostop';
import styles from '@views/gostop/styles/table.module.css';
import { CapturedCard } from '@views/gostop/ui/CapturedCard';
import { CapturedPileHead } from '@views/gostop/ui/CapturedPileHead';

interface CapturedPileProps {
  kind: CardKind;
  ids: readonly number[];
  points: number;
}

export function CapturedPile({ kind, ids, points }: CapturedPileProps) {
  return (
    <li className="min-w-0">
      <CapturedPileHead kind={kind} ids={ids} points={points} />
      <ul className={cn('flex', styles.pile)}>
        {ids.map((id) => (
          <CapturedCard key={id} id={id} />
        ))}
      </ul>
    </li>
  );
}
