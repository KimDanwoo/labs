import { PPUK_COPY } from '@views/gostop/config/copy';
import { bonusLinesOf, bonusPointsLabel } from '@views/gostop/lib/settleView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { LedgerChip } from '@views/gostop/ui/LedgerChip';
import { ResultRow } from '@views/gostop/ui/ResultRow';

export function ResultBonusRow() {
  const { result, rivalCopy } = useGostopContext();
  if (!result) return null;
  const lines = bonusLinesOf(result.bonus, rivalCopy);
  if (lines.length === 0) return null;

  return (
    <ResultRow label={PPUK_COPY.bonusRow}>
      <ul className="flex flex-wrap items-center justify-end gap-1">
        {lines.map((line) => (
          <LedgerChip key={line.side}>
            <span className="font-semibold text-text-secondary">{line.name}</span>
            <span className="font-black text-text-primary">{bonusPointsLabel(line.points)}</span>
          </LedgerChip>
        ))}
      </ul>
    </ResultRow>
  );
}
