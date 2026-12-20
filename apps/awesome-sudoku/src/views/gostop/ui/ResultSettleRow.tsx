import { RESULT_COPY } from '@views/gostop/config/copy';
import { ResultRow } from '@views/gostop/ui/ResultRow';
import { SettlementFormula } from '@views/gostop/ui/SettlementFormula';

export function ResultSettleRow() {
  return (
    <ResultRow label={RESULT_COPY.ledgerSettle}>
      <SettlementFormula />
    </ResultRow>
  );
}
