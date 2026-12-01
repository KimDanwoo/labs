import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';

export function VizPlayerControls() {
  const { index, frameCount, isFirst, isLast, isAutoPlaying, goFirst, goPrev, goNext, togglePlay } =
    useVizPlayerContext();

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 px-3 py-2">
      <Button variant="ghost" size="icon-sm" onClick={goFirst} disabled={isFirst} aria-label="처음 단계">
        <RotateCcw />
      </Button>
      <Button variant="outline" size="sm" onClick={goPrev} disabled={isFirst}>
        <ChevronLeft />
        이전
      </Button>
      <Button variant="outline" size="sm" onClick={goNext} disabled={isLast}>
        다음
        <ChevronRight />
      </Button>
      <Button size="sm" onClick={togglePlay} aria-pressed={isAutoPlaying}>
        {isAutoPlaying ? <Pause /> : <Play />}
        {isAutoPlaying ? '멈춤' : '자동 재생'}
      </Button>
      <span className="ml-auto text-xs tabular-nums text-muted-foreground">
        {index + 1} / {frameCount}
      </span>
    </div>
  );
}
