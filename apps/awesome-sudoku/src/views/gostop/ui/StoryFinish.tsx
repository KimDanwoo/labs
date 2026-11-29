import { cn } from '@shared/lib/cn';
import { STORY_COPY } from '@views/gostop/config/copy';
import { FINISH_STAGGER_MS, RIVAL_OPTIONS } from '@views/gostop/config/table';
import styles from '@views/gostop/styles/story.module.css';
import { PassSeal } from '@views/gostop/ui/PassSeal';
import { RivalFace } from '@views/gostop/ui/RivalFace';

export function StoryFinish() {
  return (
    <div className="grid gap-2 rounded-2xl bg-weak px-3 pt-3 pb-2.5 text-center">
      <ol aria-hidden="true" className="flex justify-center gap-2">
        {RIVAL_OPTIONS.map((rival, order) => (
          <li
            key={rival}
            className={cn('relative', styles.finishFace)}
            style={{ animationDelay: `${order * FINISH_STAGGER_MS}ms` }}
          >
            <RivalFace rival={rival} className="size-8" />
            <PassSeal />
          </li>
        ))}
      </ol>
      <p className="text-[13px] leading-[1.45] font-semibold break-keep text-text-secondary">
        {`${STORY_COPY.allCleared} ${STORY_COPY.finishNote}`}
      </p>
    </div>
  );
}
