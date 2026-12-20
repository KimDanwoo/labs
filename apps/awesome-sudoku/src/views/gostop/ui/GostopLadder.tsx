import { LuSwords } from 'react-icons/lu';

import { Card } from '@shared/ui/card';
import { STORY_COPY } from '@views/gostop/config/copy';
import { ladderOf, ladderProgress, stageMarkOf, stageMarkText } from '@views/gostop/lib/storyView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/story.module.css';
import { LadderRung } from '@views/gostop/ui/LadderRung';
import { LadderStats } from '@views/gostop/ui/LadderStats';
import { StoryReplay } from '@views/gostop/ui/StoryReplay';

export function GostopLadder() {
  const { setup, story } = useGostopContext();
  const mark = stageMarkOf(setup);
  if (!mark) return null;

  return (
    <Card className="grid gap-2 px-4 py-3">
      <p className="flex items-center gap-2 text-[15px] leading-5 font-bold text-text-primary [&_svg]:size-4 [&_svg]:text-text-tertiary">
        <LuSwords aria-hidden="true" />
        {STORY_COPY.title}
        <span className="ml-auto text-[13px] font-extrabold text-text-secondary tabular-nums">
          {stageMarkText(mark)}
        </span>
        <StoryReplay className="-mr-2" />
      </p>
      <div className="relative">
        <span aria-hidden="true" className={styles.track}>
          <span className={styles.progress} style={{ width: ladderProgress(story) }} />
        </span>
        <ol aria-label={STORY_COPY.title} className="relative grid grid-cols-6">
          {ladderOf(story).map((rung) => (
            <LadderRung key={rung.rival} rung={rung} />
          ))}
        </ol>
      </div>
      <LadderStats />
    </Card>
  );
}
