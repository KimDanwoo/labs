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
    <div className="space-y-10">
      <p className="rounded-lg border-l-4 border-primary bg-primary/10 px-4 py-3 text-base leading-relaxed">
        {content.summary}
      </p>
      <LearnSection title="왜 필요한가">
        <p className="text-base leading-relaxed">{content.why}</p>
      </LearnSection>
      {content.viz && (
        <LearnSection title="그림으로 보기">
          <VizPlayer.Root viz={content.viz}>
            <VizPlayer.Stage />
            <VizPlayer.Progress />
            <VizPlayer.Caption />
            <VizPlayer.Controls />
          </VizPlayer.Root>
        </LearnSection>
      )}
      <LearnStepList steps={content.steps} />
      <LearnSection title="비유">
        <p className="rounded-lg bg-muted/40 p-4 text-base leading-relaxed">{content.analogy}</p>
      </LearnSection>
      <LearnMythList myths={content.myths} />
      <LearnSourceList sources={content.sources} />
    </div>
  );
}
