import { Button } from '@shared/ui/button';
import { SLITHERLINK_COPY } from '@views/slitherlink/config/copy';
import { useSlitherlinkContext } from '@views/slitherlink/model/hooks/useSlitherlinkContext';

export function GenerationFailedOverlay() {
  const { isFailed, level, startGame } = useSlitherlinkContext();

  if (!isFailed) return null;

  return (
    <div
      role="alert"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 rounded-[20px] bg-face/95"
    >
      <span className="text-sm font-normal text-text-secondary">{SLITHERLINK_COPY.generateFailed}</span>
      <Button size="l" variant="fill" onClick={() => startGame(level)}>
        {SLITHERLINK_COPY.generateRetry}
      </Button>
    </div>
  );
}
