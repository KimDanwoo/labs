import { EVENT_LABEL } from '@views/gostop/config/copy';
import { SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { bonusLinesOf, bonusPointsLabel } from '@views/gostop/lib/settleView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function DecideBonus() {
  const { preview, rivalCopy } = useGostopContext();
  const lines = bonusLinesOf(preview.stop[SIDE.ME].bonus, rivalCopy);

  return lines.map((line) => (
    <span
      key={line.side}
      data-side={line.side}
      className="group inline-flex h-6 items-center gap-1 rounded-full bg-surface-elevated px-2 text-[12px] font-semibold whitespace-nowrap text-text-secondary ring-1 ring-border-light"
    >
      {`${line.name} ${EVENT_LABEL[TURN_EVENT.PPUK]}`}
      <b className="font-black text-text-primary group-data-[side=computer]:text-hwatu-red">
        {bonusPointsLabel(line.points)}
      </b>
    </span>
  ));
}
