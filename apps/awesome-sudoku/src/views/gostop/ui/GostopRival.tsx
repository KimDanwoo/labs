import { cn } from '@shared/lib/cn';
import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/table.module.css';
import { CapturedOpener } from '@views/gostop/ui/CapturedOpener';
import { CapturedPeek } from '@views/gostop/ui/CapturedPeek';
import { CapturedRow } from '@views/gostop/ui/CapturedRow';
import { RivalAvatar } from '@views/gostop/ui/RivalAvatar';
import { RivalBacks } from '@views/gostop/ui/RivalBacks';
import { RivalBubble } from '@views/gostop/ui/RivalBubble';
import { RivalEntrance } from '@views/gostop/ui/RivalEntrance';
import { RivalGukjin } from '@views/gostop/ui/RivalGukjin';
import { RivalProfile } from '@views/gostop/ui/RivalProfile';
import { RivalShown } from '@views/gostop/ui/RivalShown';
import { SideScore } from '@views/gostop/ui/SideScore';

export function GostopRival() {
  const { activeSide, rivalCopy } = useGostopContext();

  return (
    <section
      aria-label={rivalCopy.name}
      data-active={activeSide === SIDE.COMPUTER}
      className={cn(
        'relative grid items-center gap-x-2 [grid-area:rival] px-2.5 lg:gap-x-4 lg:px-3',
        styles.side,
        styles.rivalGrid,
      )}
    >
      <div className="relative flex items-center gap-2 [grid-area:head] lg:gap-2.5">
        <RivalEntrance>
          <RivalAvatar className="-mt-1 -mb-2 size-(--rival-avatar) lg:my-0 lg:size-[60px]" />
        </RivalEntrance>
        <div className="flex items-center gap-2 lg:flex-col lg:items-start lg:gap-1.5">
          <RivalProfile />
          <RivalBacks />
        </div>
        <RivalBubble />
        <RivalShown />
      </div>
      <div className="flex items-center justify-end gap-1 [grid-area:score] lg:self-start">
        <RivalGukjin />
        <SideScore side={SIDE.COMPUTER} />
      </div>
      <div className="flex min-w-0 items-center gap-1.5 [grid-area:cap] lg:gap-2">
        <div className="min-w-0 flex-1">
          <CapturedRow side={SIDE.COMPUTER} />
        </div>
        <CapturedPeek side={SIDE.COMPUTER} />
      </div>
      <CapturedOpener side={SIDE.COMPUTER} />
    </section>
  );
}
