import { cn } from '@shared/lib/cn';
import { LEVEL_LABEL, STORY_COPY } from '@views/gostop/config/copy';
import { RIVAL_NAMES } from '@views/gostop/config/story';
import { stageOfRival, stakeLine } from '@views/gostop/lib/storyView';
import type { RivalId } from '@views/gostop/model/types/story';
import styles from '@views/gostop/styles/story.module.css';
import { RivalFace } from '@views/gostop/ui/RivalFace';

interface ResultNextRivalProps {
  rival: RivalId;
}

export function ResultNextRival({ rival }: ResultNextRivalProps) {
  const stage = stageOfRival(rival);
  if (!stage) return null;

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-weak py-2 pr-2 pl-3.5">
      <span
        className={cn(
          'inline-flex h-7 shrink-0 items-center rounded-md border-2 border-hwatu-red px-1.5 text-[13px] leading-none font-black text-hwatu-red',
          styles.clearStamp,
        )}
      >
        {STORY_COPY.clearBadge}
      </span>
      <p className="grid min-w-0 flex-1 gap-0.5 text-left">
        <span className="text-[11px] leading-[14px] font-semibold text-text-tertiary">{STORY_COPY.nextRival}</span>
        <span className="truncate text-[15px] leading-5 font-extrabold text-text-primary">{RIVAL_NAMES[rival]}</span>
        <span className="text-[12px] leading-4 font-bold text-text-secondary tabular-nums">
          {`${stakeLine(stage.stake)} · ${LEVEL_LABEL[stage.level]}`}
        </span>
      </p>
      <RivalFace rival={rival} className={cn('size-12', styles.nextFace)} />
    </div>
  );
}
