import { useVizPlayerContext } from '@features/learn-content/model/hooks/useVizPlayerContext';
import { BoardFrameView } from '@features/learn-content/ui/viz/BoardFrameView';
import { FlowFrame } from '@features/learn-content/ui/viz/FlowFrame';
import { SequenceFrameView } from '@features/learn-content/ui/viz/SequenceFrameView';
import { TimelineFrameView } from '@features/learn-content/ui/viz/TimelineFrameView';

export function VizFrameView() {
  const { viz, index } = useVizPlayerContext();

  if (viz.type === 'flow') return <FlowFrame viz={viz} index={index} />;
  if (viz.type === 'sequence') return <SequenceFrameView viz={viz} index={index} />;
  if (viz.type === 'board') return <BoardFrameView viz={viz} index={index} />;
  return <TimelineFrameView viz={viz} index={index} />;
}
