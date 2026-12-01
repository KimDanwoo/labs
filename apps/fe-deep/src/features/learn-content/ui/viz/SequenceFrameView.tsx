import type { SequenceViz } from '@entities/question';

import { toVizItems } from '@features/learn-content/lib/vizItems';
import { SequenceMessageRow } from '@features/learn-content/ui/viz/SequenceMessageRow';
import { VizItemList } from '@features/learn-content/ui/viz/VizItemList';

interface SequenceFrameViewProps {
  viz: SequenceViz;
  index: number;
}

export function SequenceFrameView({ viz, index }: SequenceFrameViewProps) {
  const frame = viz.frames[index];
  if (!frame) return null;
  const previous = viz.frames[index - 1];
  const shown = viz.messages.slice(0, frame.message_count);
  const hasNewMessage = !previous || previous.message_count < frame.message_count;
  const labels = viz.fact_labels ?? viz.actors;
  const hasFacts = viz.frames.some((item) => item.facts.some((side) => side.length > 0));

  return (
    <div className="min-w-[28rem] space-y-4">
      <ol className="grid grid-cols-[6.5rem_1fr_6.5rem] items-end gap-y-3">
        <li className="rounded-md bg-muted/60 px-2 py-1 text-center text-xs font-semibold">{viz.actors[0]}</li>
        <li className="col-start-3 rounded-md bg-muted/60 px-2 py-1 text-center text-xs font-semibold">
          {viz.actors[1]}
        </li>
        {shown.map((message, messageIndex) => (
          <SequenceMessageRow
            key={`${message.label}-${messageIndex}`}
            message={message}
            isEntering={hasNewMessage && messageIndex === shown.length - 1}
          />
        ))}
      </ol>
      {hasFacts && (
        <div className="grid grid-cols-2 gap-2">
          <VizItemList
            title={labels[0]}
            items={toVizItems(frame.facts[0])}
            previous={previous && toVizItems(previous.facts[0])}
          />
          <VizItemList
            title={labels[1]}
            items={toVizItems(frame.facts[1])}
            previous={previous && toVizItems(previous.facts[1])}
          />
        </div>
      )}
    </div>
  );
}
