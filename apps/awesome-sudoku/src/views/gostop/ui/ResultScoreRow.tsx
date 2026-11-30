import { RESULT_COPY } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ResultRow } from '@views/gostop/ui/ResultRow';
import { ResultSpecial } from '@views/gostop/ui/ResultSpecial';
import { ScoreLineChips } from '@views/gostop/ui/ScoreLineChips';

export function ResultScoreRow() {
  const { result } = useGostopContext();
  if (!result?.winner) return null;

  return (
    <ResultRow label={RESULT_COPY.ledgerScore}>
      {result.special ? (
        <ResultSpecial kind={result.special} base={result.base} />
      ) : (
        <ScoreLineChips side={result.winner} />
      )}
    </ResultRow>
  );
}
