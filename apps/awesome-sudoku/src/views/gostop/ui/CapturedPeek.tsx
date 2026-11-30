import { LuMaximize2 } from 'react-icons/lu';

import { cn } from '@shared/lib/cn';
import { SHEET_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { CAPTURED_PEEK } from '@views/gostop/config/table';
import { hasCaptured, isPeekCompact } from '@views/gostop/lib/capturedPeek';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { Side } from '@views/gostop/model/types/gostop';
import styles from '@views/gostop/styles/table.module.css';

interface CapturedPeekProps {
  side: Side;
}

export function CapturedPeek({ side }: CapturedPeekProps) {
  const { captured, risks, gukjin, openCaptured } = useGostopContext();
  if (!hasCaptured(captured[side])) return null;
  const isCompact = isPeekCompact(side, risks.length, gukjin[SIDE.ME] !== null);

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={SHEET_COPY.openCaptured}
      data-compact={isCompact}
      onClick={openCaptured}
      className={cn(CAPTURED_PEEK, styles.capturedPeekIn)}
    >
      <LuMaximize2 aria-hidden="true" className="size-3.5 shrink-0" />
      <span aria-hidden="true" className={cn(isCompact && 'max-lg:hidden')}>
        {SHEET_COPY.peek}
      </span>
    </button>
  );
}
