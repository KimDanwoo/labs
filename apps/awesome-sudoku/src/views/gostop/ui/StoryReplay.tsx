import { LuClapperboard } from 'react-icons/lu';

import { cn } from '@shared/lib/cn';
import { SCENE_COPY } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

interface StoryReplayProps {
  className?: string;
}

export function StoryReplay({ className }: StoryReplayProps) {
  const { scene } = useGostopContext();
  if (!scene.canReplay) return null;

  return (
    <button
      type="button"
      aria-label={SCENE_COPY.replay}
      aria-haspopup="dialog"
      onClick={scene.replay}
      className={cn(
        '-my-3 inline-flex h-11 cursor-pointer items-center gap-1 rounded-full px-2 text-[13px] font-bold text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-accent [&_svg]:size-4',
        className,
      )}
    >
      <LuClapperboard aria-hidden="true" />
      {SCENE_COPY.replayShort}
    </button>
  );
}
