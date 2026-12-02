import { Button } from '@shared/ui/Button';

import type { CardJumpRow } from '@views/learn/lib/cardJumpRows';
import { KnownStateBadge } from '@views/learn/ui/KnownStateBadge';

interface CardJumpItemProps {
  row: CardJumpRow;
  onSelect: (index: number) => void;
}

export function CardJumpItem({ row, onSelect }: CardJumpItemProps) {
  const handleSelect = () => onSelect(row.index);

  return (
    <li>
      <Button
        variant="ghost"
        onClick={handleSelect}
        aria-current={row.isCurrent ? 'step' : undefined}
        autoFocus={row.isCurrent}
        className="h-auto w-full justify-start gap-3 py-2.5 text-left font-normal aria-[current=step]:bg-accent aria-[current=step]:font-semibold"
      >
        <span className="w-6 shrink-0 text-right text-sm tabular-nums text-muted-foreground">{row.index + 1}</span>
        <span className="min-w-0 flex-1 truncate">{row.prompt}</span>
        <KnownStateBadge state={row.state} />
      </Button>
    </li>
  );
}
