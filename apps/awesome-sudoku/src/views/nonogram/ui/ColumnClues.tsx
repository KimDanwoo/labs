import { cn } from '@shared/lib/cn';
import { CLUE_TEXT } from '@views/nonogram/config/boardView';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { isLineDone } from '@views/nonogram/lib/judgement';
import { colCells } from '@views/nonogram/lib/lines';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';

interface ColumnCluesProps {
  activeCell: number | null;
}

export function ColumnClues({ activeCell }: ColumnCluesProps) {
  const { puzzle, cells, boardSize, level } = useNonogramContext();
  const activeCol = activeCell === null ? null : activeCell % boardSize;

  return (
    <div
      style={{ gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))` }}
      className="grid border-x-2 border-transparent pb-2"
    >
      {Array.from({ length: boardSize }, (_, col) => {
        const clue = puzzle?.cols[col] ?? [];
        const isDone = isLineDone(cells, colCells(col, boardSize), clue);
        return (
          <p
            key={col}
            aria-label={`${NONOGRAM_COPY.colClueLabel(col + 1)} ${clue.join(' ')}`}
            className={cn(
              'flex flex-col items-center justify-end rounded-t-md pt-1 leading-[1.25] font-semibold font-tabular',
              CLUE_TEXT[level],
              col === activeCol && 'bg-cell-related',
              isDone ? 'text-text-tertiary/60' : 'text-text-primary',
            )}
          >
            {clue.map((run, index) => (
              <span key={index}>{run}</span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
