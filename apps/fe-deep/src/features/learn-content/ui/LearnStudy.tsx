import type { LearnContent } from '@entities/question';

import { LearnMythList } from '@features/learn-content/ui/LearnMythList';
import { LearnSection } from '@features/learn-content/ui/LearnSection';
import { LearnSourceList } from '@features/learn-content/ui/LearnSourceList';
import { LearnStepList } from '@features/learn-content/ui/LearnStepList';
import { VizPlayer } from '@features/learn-content/ui/viz/vizPlayer';

interface LearnStudyProps {
  content: LearnContent;
}

export function LearnStudy({ content }: LearnStudyProps) {
  return (
    <div className="space-y-6">
      <p className="text-base font-semibold leading-relaxed">{content.summary}</p>
      <LearnSection title="왜 필요한가">
        <p className="text-sm leading-relaxed text-muted-foreground">{content.why}</p>
      </LearnSection>
      {content.viz && (
        <LearnSection title="그림으로 보기 · 한 단계씩 넘기거나 자동 재생">
          <VizPlayer.Root viz={content.viz}>
            <VizPlayer.Stage />
            <VizPlayer.Caption />
            <VizPlayer.Controls />
          </VizPlayer.Root>
        </LearnSection>
      )}
      <LearnStepList steps={content.steps} />
      <LearnSection title="비유">
        <p className="rounded-lg bg-muted/40 p-3 text-sm leading-relaxed">{content.analogy}</p>
      </LearnSection>
      <LearnMythList myths={content.myths} />
      <LearnSourceList sources={content.sources} />
    </div>
  );
}
