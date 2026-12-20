import { cn } from '@shared/lib/cn';
import { CLUE_TEXT } from '@views/nonogram/config/boardView';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { isLineDone } from '@views/nonogram/lib/judgement';
import { rowCells } from '@views/nonogram/lib/lines';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';

interface RowCluesProps {
  activeCell: number | null;
}

export function RowClues({ activeCell }: RowCluesProps) {
  const { puzzle, cells, boardSize, level } = useNonogramContext();
  const activeRow = activeCell === null ? null : Math.floor(activeCell / boardSize);

  return (
    <div
      style={{ gridTemplateRows: `repeat(${boardSize}, minmax(0, 1fr))` }}
      className="grid border-y-2 border-transparent pr-2"
    >
      {Array.from({ length: boardSize }, (_, row) => {
        const clue = puzzle?.rows[row] ?? [];
        const isDone = isLineDone(cells, rowCells(row, boardSize), clue);
        return (
          <p
            key={row}
            aria-label={`${NONOGRAM_COPY.rowClueLabel(row + 1)} ${clue.join(' ')}`}
            className={cn(
              'flex items-center justify-end rounded-l-md pl-1.5 font-semibold font-tabular',
              CLUE_TEXT[level],
              row === activeRow && 'bg-cell-related',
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
