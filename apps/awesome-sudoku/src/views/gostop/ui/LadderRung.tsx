import { cn } from '@shared/lib/cn';
import { RUNG_LABEL } from '@views/gostop/config/copy';
import { RUNG_NAME_CLASS } from '@views/gostop/config/table';
import type { Rung } from '@views/gostop/model/types/storyView';
import styles from '@views/gostop/styles/story.module.css';
import { PassSeal } from '@views/gostop/ui/PassSeal';
import { RivalFace } from '@views/gostop/ui/RivalFace';

interface LadderRungProps {
  rung: Rung;
}

export function LadderRung({ rung }: LadderRungProps) {
  const isLocked = rung.state === 'locked';
  const isPassed = rung.state === 'passed';
  const isCurrent = rung.state === 'current';

  return (
    <li aria-current={isCurrent ? 'step' : undefined} className="grid justify-items-center gap-1">
      <span data-state={rung.state} className={styles.rung}>
        {isLocked ? <span aria-hidden="true">?</span> : <RivalFace rival={rung.rival} className="size-8" />}
        {isPassed && <PassSeal />}
      </span>
      <span className={cn('text-center text-[11px] leading-[13px] font-semibold', RUNG_NAME_CLASS[rung.state])}>
        {rung.lines.map((line) => (
          <span key={line} className="block whitespace-nowrap">
            {line}
          </span>
        ))}
        <span className="sr-only">{`, ${RUNG_LABEL[rung.state]}`}</span>
      </span>
    </li>
  );
}
