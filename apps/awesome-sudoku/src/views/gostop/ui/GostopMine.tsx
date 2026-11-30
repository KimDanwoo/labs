import { cn } from '@shared/lib/cn';
import { BOARD_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/table.module.css';
import { CapturedOpener } from '@views/gostop/ui/CapturedOpener';
import { CapturedPeek } from '@views/gostop/ui/CapturedPeek';
import { CapturedRow } from '@views/gostop/ui/CapturedRow';
import { GostopCompanions } from '@views/gostop/ui/GostopCompanions';
import { GukjinSwitch } from '@views/gostop/ui/GukjinSwitch';
import { RiskChips } from '@views/gostop/ui/RiskChips';
import { SidePurse } from '@views/gostop/ui/SidePurse';
import { SideScore } from '@views/gostop/ui/SideScore';

export function GostopMine() {
  const { activeSide } = useGostopContext();

  return (
    <section
      aria-label={BOARD_COPY.mineLabel}
      data-active={activeSide === SIDE.ME}
      className={cn('relative grid [grid-area:mine] px-2.5 lg:gap-x-4 lg:px-3', styles.side, styles.mineGrid)}
    >
      <div
        className={cn(
          'flex items-center gap-0.5 [grid-area:aside] lg:gap-1 lg:flex-col-reverse lg:items-end lg:justify-center',
          styles.mineHead,
        )}
      >
        <SidePurse side={SIDE.ME} />
        <RiskChips />
        <GukjinSwitch tone="table" />
        <SideScore side={SIDE.ME} />
        <CapturedPeek side={SIDE.ME} />
        <GostopCompanions />
      </div>
      <div className="min-w-0 [grid-area:cap]">
        <CapturedRow side={SIDE.ME} />
      </div>
      <CapturedOpener side={SIDE.ME} />
    </section>
  );
}
