import { isLedgerShown } from '@views/gostop/lib/settleView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ResultBonusRow } from '@views/gostop/ui/ResultBonusRow';
import { ResultMultiplierRow } from '@views/gostop/ui/ResultMultiplierRow';
import { ResultScoreRow } from '@views/gostop/ui/ResultScoreRow';
import { ResultSettleRow } from '@views/gostop/ui/ResultSettleRow';

export function ResultSummary() {
  const { result } = useGostopContext();
  if (!isLedgerShown(result)) return null;

  return (
    <dl className="grid gap-2">
      <ResultScoreRow />
      <ResultMultiplierRow />
      <ResultBonusRow />
      <ResultSettleRow />
    </dl>
  );
}
