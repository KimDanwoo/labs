import { cn } from '@shared/lib/cn';
import { PEEK_MARK, PEEK_SEAL } from '@views/gostop/config/cardStyle';
import { peekChipOf } from '@views/gostop/lib/stackMarks';
import styles from '@views/gostop/styles/table.module.css';
import { SealGlyph } from '@views/gostop/ui/SealGlyph';

interface PeekMarkProps {
  id: number;
}

export function PeekMark({ id }: PeekMarkProps) {
  const chip = peekChipOf(id);
  if (chip === null) return <SealGlyph className={cn(PEEK_SEAL, styles.peekMark)} />;

  return <span className={cn(PEEK_MARK, chip.tone, styles.peekMark)}>{chip.text}</span>;
}
