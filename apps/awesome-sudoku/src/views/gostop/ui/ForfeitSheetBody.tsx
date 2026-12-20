import { cn } from '@shared/lib/cn';
import { Button } from '@shared/ui/button';
import { FORFEIT_COPY } from '@views/gostop/config/copy';
import { SHEET_ACTIONS } from '@views/gostop/config/table';
import { formatMoney } from '@views/gostop/lib/moneyView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function ForfeitSheetBody() {
  const { forfeitLoss, confirmForfeit, closeForfeit } = useGostopContext();

  return (
    <div className="grid gap-3">
      <p className="text-[15px] text-text-secondary break-keep">{FORFEIT_COPY.note}</p>
      <p className="flex items-center justify-between rounded-2xl bg-weak px-4 py-3 text-[15px] font-bold">
        <span>{FORFEIT_COPY.lossPrefix}</span>
        <span className="tabular-nums">{formatMoney(forfeitLoss)}</span>
      </p>
      <div className={cn('grid grid-cols-2 gap-2', SHEET_ACTIONS)}>
        <Button variant="weak" size="xl" isFull onClick={closeForfeit}>
          {FORFEIT_COPY.keep}
        </Button>
        <Button size="xl" isFull onClick={confirmForfeit}>
          {FORFEIT_COPY.confirm}
        </Button>
      </div>
    </div>
  );
}
