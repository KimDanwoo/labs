import { cn } from '@shared/lib/cn';
import { GOSTOP_COPY, GUKJIN_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { GUKJIN_SWITCH, type GukjinTone } from '@views/gostop/config/table';
import { gukjinLabelOf } from '@views/gostop/lib/gukjinView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/choice.module.css';

interface GukjinSwitchProps {
  tone: GukjinTone;
  describedBy?: string;
}

export function GukjinSwitch({ tone, describedBy }: GukjinSwitchProps) {
  const { gukjin, risks, setGukjin } = useGostopContext();
  const view = gukjin[SIDE.ME];
  if (!view) return null;
  const look = GUKJIN_SWITCH[tone];
  const isCrowded = tone === 'table' && risks.length > 1;
  const hasPreview = view.canSwitch && !isCrowded;

  const handleToggle = () => {
    if (view.canSwitch) setGukjin(!view.isPi);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={view.isPi}
      aria-disabled={!view.canSwitch}
      aria-label={gukjinLabelOf(view)}
      aria-describedby={describedBy}
      onClick={handleToggle}
      className={cn(
        'relative z-20 inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full py-0.5 pr-0.5 pl-2 text-[12px] font-bold whitespace-nowrap ring-1 before:absolute before:-inset-y-2 before:inset-x-0 aria-disabled:cursor-default aria-disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-felt-accent',
        look.frame,
      )}
    >
      <span key={String(view.isPi)} className={cn('rounded-full', look.label, styles.flip)}>
        {GUKJIN_COPY.label}
      </span>
      <span data-pi={view.isPi} className={cn('group relative grid grid-cols-2 rounded-full p-0.5', look.track)}>
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-lemon group-data-[pi=true]:translate-x-full',
            styles.thumb,
          )}
        />
        <span className="relative px-1.5 leading-5 group-data-[pi=false]:text-ink">{GUKJIN_COPY.yeol}</span>
        <span className="relative px-1.5 leading-5 group-data-[pi=true]:text-ink">{GUKJIN_COPY.pi}</span>
      </span>
      {hasPreview && (
        <span aria-hidden="true" className={cn('pr-1.5 pl-0.5 tabular-nums', look.preview)}>
          {`→${view.switchedPoints}${GOSTOP_COPY.points}`}
        </span>
      )}
    </button>
  );
}
