import { cappedNote, settlementLine } from '@views/gostop/lib/moneyView';
import { netFormulaOf } from '@views/gostop/lib/settleView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function SettlementFormula() {
  const { result, settlement, rivalCopy } = useGostopContext();
  if (!settlement) return null;
  const net = result ? netFormulaOf(result) : '';
  const line = settlementLine(settlement);
  const note = cappedNote(line, settlement.amount, rivalCopy);

  return (
    <>
      {net && <span className="w-full text-right text-[13px] whitespace-nowrap text-text-secondary">{net}</span>}
      <span className="font-extrabold whitespace-nowrap">{line.formula}</span>
      {note && <span className="w-full text-right text-[12px] text-text-tertiary break-keep">{note}</span>}
    </>
  );
}
