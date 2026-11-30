import { cn } from '@shared/lib/cn';
import { FLOOR_CELL } from '@views/gostop/config/table';
import { isBuriedAt } from '@views/gostop/lib/stackMarks';
import styles from '@views/gostop/styles/table.module.css';
import { FloorCard } from '@views/gostop/ui/FloorCard';
import { StackMarks } from '@views/gostop/ui/StackMarks';
import { StackOwner } from '@views/gostop/ui/StackOwner';
import { StackPeek } from '@views/gostop/ui/stackPeek';

interface FloorSlotProps {
  month: number;
  ids: readonly number[];
}

export function FloorSlot({ month, ids }: FloorSlotProps) {
  const isEmpty = ids.length === 0;

  return (
    <li
      aria-hidden={isEmpty || undefined}
      data-depth={ids.length}
      className={cn('flex flex-col', styles.slot, FLOOR_CELL[month])}
    >
      {ids.map((id, index) => (
        <FloorCard key={id} id={id} stackIndex={index} isBuried={isBuriedAt(index, ids.length)} />
      ))}
      <StackMarks ids={ids} />
      <StackPeek.Toggle month={month} ids={ids} />
      <StackOwner month={month} count={ids.length} />
    </li>
  );
}
