import { LayoutGroup } from 'framer-motion';
import { useId } from 'react';

import type { BoardViz } from '@entities/question';

import { useBoardPlacement } from '@features/learn-content/model/hooks/useBoardPlacement';
import { BoardCode } from '@features/learn-content/ui/viz/BoardCode';
import { VizItemList } from '@features/learn-content/ui/viz/VizItemList';

interface BoardFrameViewProps {
  viz: BoardViz;
  index: number;
}

export function BoardFrameView({ viz, index }: BoardFrameViewProps) {
  const layoutGroupId = useId();
  const { current, previous, shownIds } = useBoardPlacement(viz);
  const frame = viz.frames[index];
  if (!frame) return null;

  return (
    <div className="space-y-3">
      {viz.code && <BoardCode lines={viz.code} activeLine={frame.line} />}
      <LayoutGroup id={layoutGroupId}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))]">
          {viz.columns.map((column) => (
            <VizItemList
              key={column.id}
              title={column.title}
              items={current[column.id] ?? []}
              previous={previous?.[column.id]}
              shownIds={shownIds}
            />
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}
