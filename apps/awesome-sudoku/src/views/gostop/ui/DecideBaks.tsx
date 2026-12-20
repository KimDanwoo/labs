import { SIDE } from '@views/gostop/config/game';
import { isCarried } from '@views/gostop/lib/carryView';
import { stopPayout } from '@views/gostop/lib/moneyView';
import { hasPpukBonus, stopCappedNote, stopMoneyOf } from '@views/gostop/lib/settleView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { BakStamp } from '@views/gostop/ui/BakStamp';
import { CarryStamp } from '@views/gostop/ui/CarryStamp';
import { DecideBonus } from '@views/gostop/ui/DecideBonus';
import { ShakeStamp } from '@views/gostop/ui/ShakeStamp';

export function DecideBaks() {
  const { wallet, preview, rivalCopy } = useGostopContext();
  const stop = preview.stop[SIDE.ME];
  const payout = stopPayout(wallet, stop);
  const { flow } = stopMoneyOf(wallet, stop);
  const hasMultiplier = [payout.baks.length, stop.shakes].some((count) => count > 0);
  const hasDetail = [hasMultiplier, payout.isCapped, isCarried(stop.carry), hasPpukBonus(stop.bonus)].some(Boolean);
  if (!hasDetail) return null;

  return (
    <p className="col-span-full flex flex-wrap items-center gap-1.5 pl-7">
      <ShakeStamp count={stop.shakes} />
      {payout.baks.map((bak, order) => (
        <BakStamp key={bak} bak={bak} order={order} />
      ))}
      <CarryStamp carry={stop.carry} order={payout.baks.length} />
      <DecideBonus />
      {payout.isCapped && (
        <span className="text-[12px] font-semibold text-text-tertiary">{stopCappedNote(flow, rivalCopy)}</span>
      )}
    </p>
  );
}
