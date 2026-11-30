import { StatusPill } from '@shared/ui/status-pill';
import { OUTCOME_TITLE, STATUS_TEXT } from '@views/gostop/config/copy';
import { STATUS_PILL } from '@views/gostop/config/table';
import { gameStatus, outcomeOf } from '@views/gostop/lib/view';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { StatusReopen } from '@views/gostop/ui/StatusReopen';

export function GostopStatus() {
  const { phase, turn, result, isDecideClosed, isChongtongClosed } = useGostopContext();
  const status = gameStatus(phase, turn);
  const isOver = status === 'over';
  const isReopenable = isDecideClosed || isChongtongClosed;

  if (isReopenable) return <StatusReopen />;

  return (
    <StatusPill.Root tone={isOver ? 'weak' : 'lemon'} className={STATUS_PILL}>
      {isOver ? OUTCOME_TITLE[outcomeOf(result)] : STATUS_TEXT[status]}
    </StatusPill.Root>
  );
}
