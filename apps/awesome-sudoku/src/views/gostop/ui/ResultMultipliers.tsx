import { isCarried } from '@views/gostop/lib/carryView';
import { bakLines } from '@views/gostop/lib/resultLines';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { BakStamp } from '@views/gostop/ui/BakStamp';
import { CarryStamp } from '@views/gostop/ui/CarryStamp';
import { GoLine } from '@views/gostop/ui/GoLine';
import { ShakeLine } from '@views/gostop/ui/ShakeLine';

export function ResultMultipliers() {
  const { result, captured, goCount, rivalCopy } = useGostopContext();
  if (!result) return null;
  const hasGo = result.goCount > 0;
  const isCarry = isCarried(result.carry);

  return (
    <ul className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1.5">
      {hasGo && <GoLine goCount={result.goCount} />}
      <ShakeLine />
      {bakLines(result, captured, goCount, rivalCopy).map((line, order) => (
        <li key={line.bak} className="inline-flex items-center gap-1">
          <BakStamp bak={line.bak} order={order} />
          <span className="text-[12px] font-semibold whitespace-nowrap text-text-tertiary">{line.reason}</span>
        </li>
      ))}
      {isCarry && (
        <li className="inline-flex">
          <CarryStamp carry={result.carry} order={result.baks.length} />
        </li>
      )}
    </ul>
  );
}
