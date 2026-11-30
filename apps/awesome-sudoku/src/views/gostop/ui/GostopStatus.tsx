import { StatusPill } from '@shared/ui/status-pill';
import { GOSTOP_COPY, OUTCOME_TITLE, STATUS_TEXT } from '@views/gostop/config/copy';
import { STATUS_PILL } from '@views/gostop/config/table';
import { gameStatus, outcomeOf } from '@views/gostop/lib/view';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function GostopStatus() {
  const { phase, turn, result, isDecideClosed, openDecide, isChongtongClosed, openChongtong } = useGostopContext();
  const status = gameStatus(phase, turn);
  const statusText = STATUS_TEXT[status];
  const isOver = status === 'over';
  const isReopenable = isDecideClosed || isChongtongClosed;

  const handleReopen = () => (isChongtongClosed ? openChongtong() : openDecide());

  if (isReopenable) {
    return (
      <button
        type="button"
        aria-label={isChongtongClosed ? GOSTOP_COPY.chongtongReopen : GOSTOP_COPY.decideReopen}
        onClick={handleReopen}
        className="grid min-h-11 place-items-center rounded-full motion-safe:animate-pulse"
      >
        <StatusPill.Root tone="lemon" className={STATUS_PILL}>
          {statusText}
        </StatusPill.Root>
      </button>
    );
  }

  return (
    <StatusPill.Root tone={isOver ? 'weak' : 'lemon'} className={STATUS_PILL}>
      {isOver ? OUTCOME_TITLE[outcomeOf(result)] : statusText}
    </StatusPill.Root>
  );
}
