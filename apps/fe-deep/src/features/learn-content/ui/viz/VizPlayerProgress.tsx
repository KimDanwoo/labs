import { cn } from '@shared/lib/cn';

import { VIZ_DOT_CLASS } from '@features/learn-content/config/viz';
import { stepPosition } from '@features/learn-content/lib/vizFrames';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';

export function VizPlayerProgress() {
  const { index, frameCount, goTo } = useVizPlayerContext();
  const frames = Array.from({ length: frameCount }, (_, frameIndex) => frameIndex);

  return (
    <div className="flex items-center gap-2 border-t border-border/60 px-2 py-1">
      <ol aria-label="단계" className="flex min-w-0 flex-1 items-center">
        {frames.map((frameIndex) => (
          <li key={frameIndex} className="flex max-w-7 min-w-4 flex-1">
            <button
              type="button"
              aria-label={`${frameIndex + 1}단계 보기`}
              aria-current={frameIndex === index ? 'step' : undefined}
              onClick={() => goTo(frameIndex)}
              className="group grid h-7 w-full place-items-center rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-all duration-300 group-hover:bg-primary/80 motion-reduce:transition-none',
                  VIZ_DOT_CLASS[stepPosition(frameIndex, index)],
                )}
              />
            </button>
          </li>
        ))}
      </ol>
      <span className="pr-1 text-xs tabular-nums text-muted-foreground">
        {index + 1} / {frameCount}
      </span>
    </div>
  );
}
