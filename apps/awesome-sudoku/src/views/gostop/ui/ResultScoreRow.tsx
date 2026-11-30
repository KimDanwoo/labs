import { GOSTOP_COPY, PPUK_COPY, RESULT_COPY } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { LedgerChip } from '@views/gostop/ui/LedgerChip';
import { ResultRow } from '@views/gostop/ui/ResultRow';
import { ScoreLineChips } from '@views/gostop/ui/ScoreLineChips';

export function ResultScoreRow() {
  const { result } = useGostopContext();
  if (!result?.winner) return null;

  return (
    <ResultRow label={RESULT_COPY.ledgerScore}>
      {result.special ? (
        <ul className="flex flex-wrap items-center justify-end gap-1">
          <LedgerChip>
            <span className="font-semibold text-text-secondary">{PPUK_COPY.threePpuk}</span>
            <span className="font-black text-text-primary">{`${result.base}${GOSTOP_COPY.points}`}</span>
          </LedgerChip>
        </ul>
      ) : (
        <ScoreLineChips side={result.winner} />
      )}
    </ResultRow>
  );
}
