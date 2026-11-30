import { RESULT_COPY } from '@views/gostop/config/copy';
import { hasMultiplierOf } from '@views/gostop/lib/settleView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ResultMultipliers } from '@views/gostop/ui/ResultMultipliers';
import { ResultRow } from '@views/gostop/ui/ResultRow';

export function ResultMultiplierRow() {
  const { result } = useGostopContext();
  if (!result?.winner) return null;
  if (!hasMultiplierOf(result)) return null;

  return (
    <ResultRow label={RESULT_COPY.ledgerMultiplier}>
      <ResultMultipliers />
    </ResultRow>
  );
}
