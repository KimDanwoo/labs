import type { SequenceViz } from '@entities/question';

import { enteringMessageStart } from '@features/learn-content/lib/vizFrames';
import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';
import { SequenceFacts } from '@features/learn-content/ui/viz/SequenceFacts';
import { SequenceMessageRow } from '@features/learn-content/ui/viz/SequenceMessageRow';

interface SequenceFrameViewProps {
  viz: SequenceViz;
  index: number;
}

export function SequenceFrameView({ viz, index }: SequenceFrameViewProps) {
  const { previousIndex } = useVizPlayerContext();
  const frame = viz.frames[index];
  if (!frame) return null;
  const previous = previousIndex === null ? undefined : viz.frames[previousIndex];
  const shown = viz.messages.slice(0, frame.message_count);
  const enteringFrom = enteringMessageStart(frame.message_count, previous?.message_count ?? null);
  const hasFacts = viz.frames.some((item) => item.facts.some((side) => side.length > 0));

  return (
    <div className="space-y-4 sm:min-w-[28rem]">
      <ol className="grid grid-cols-2 items-end gap-x-2 gap-y-3 sm:grid-cols-[6.5rem_1fr_6.5rem] sm:gap-x-0">
        <li className="rounded-md bg-muted/60 px-2 py-1 text-center text-xs font-semibold">{viz.actors[0]}</li>
        <li className="rounded-md bg-muted/60 px-2 py-1 text-center text-xs font-semibold sm:col-start-3">
          {viz.actors[1]}
        </li>
        {shown.map((message, messageIndex) => (
          <SequenceMessageRow
            key={`${message.label}-${messageIndex}`}
            message={message}
            isEntering={messageIndex >= enteringFrom}
          />
        ))}
      </ol>
      {hasFacts && (
        <SequenceFacts labels={viz.fact_labels ?? viz.actors} facts={frame.facts} previous={previous?.facts} />
      )}
    </div>
  );
}
