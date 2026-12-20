import { SIDE } from '@views/gostop/config/game';
import { ladderStatsOf } from '@views/gostop/lib/storyView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function LadderStats() {
  const { setup, wallet } = useGostopContext();

  return (
    <dl className="grid grid-cols-[1fr_1fr_1.45fr] gap-0.5 rounded-2xl bg-weak px-1.5 py-1.5 text-center">
      {ladderStatsOf(setup, wallet.money[SIDE.COMPUTER]).map((stat) => (
        <div key={stat.label} className="grid min-w-0 gap-px">
          <dt className="text-[11px] leading-[14px] font-semibold text-text-tertiary">{stat.label}</dt>
          <dd className="text-[13px] leading-[17px] font-extrabold whitespace-nowrap text-text-primary tabular-nums">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
