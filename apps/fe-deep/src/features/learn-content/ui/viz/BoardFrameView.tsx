import type { BoardViz } from '@entities/question';

import { BoardCode } from '@features/learn-content/ui/viz/BoardCode';
import { VizItemList } from '@features/learn-content/ui/viz/VizItemList';

interface BoardFrameViewProps {
  viz: BoardViz;
  index: number;
}

export function BoardFrameView({ viz, index }: BoardFrameViewProps) {
  const frame = viz.frames[index];
  if (!frame) return null;
  const previous = viz.frames[index - 1];

  return (
    <div className="space-y-3">
      {viz.code && <BoardCode lines={viz.code} activeLine={frame.line} />}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">
        {viz.columns.map((column) => (
          <VizItemList
            key={column.id}
            title={column.title}
            items={frame.columns[column.id] ?? []}
            previous={previous?.columns[column.id]}
          />
        ))}
      </div>
    </div>
  );
}
