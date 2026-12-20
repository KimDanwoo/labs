import type { KeyboardEvent, MouseEvent } from 'react';

import { cn } from '@shared/lib/cn';
import { CELL, CELL_LABEL, CROSS_KEY, KEYBOARD_CLICK, MARK_MODE } from '@views/nonogram/config/board';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { cellFrame, isSameLine } from '@views/nonogram/lib/cellFrame';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';
import { LuX } from 'react-icons/lu';

interface BoardCellProps {
  cell: number;
  activeCell: number | null;
  focusCell: number;
}

export function BoardCell({ cell, activeCell, focusCell }: BoardCellProps) {
  const { cells, boardSize, lastHintCell, mode, mark } = useNonogramContext();
  const state = cells[cell] ?? CELL.BLANK;
  const row = Math.floor(cell / boardSize) + 1;
  const col = (cell % boardSize) + 1;
  const isRelated = isSameLine(cell, activeCell, boardSize);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail === KEYBOARD_CLICK) mark(cell, mode);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key.toLowerCase() !== CROSS_KEY) return;
    event.preventDefault();
    mark(cell, MARK_MODE.CROSS);
  };

  return (
    <button
      type="button"
      data-cell={cell}
      tabIndex={cell === focusCell ? 0 : -1}
      aria-label={NONOGRAM_COPY.cellLabel(row, col, CELL_LABEL[state])}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        'relative flex aspect-square min-w-0 items-center justify-center outline-none focus-visible:z-10 focus-visible:shadow-[inset_0_0_0_2px_var(--color-accent)]',
        cellFrame(cell, boardSize),
        isRelated ? 'bg-cell-related' : 'bg-surface-primary',
      )}
    >
      {state === CELL.FILLED && <span aria-hidden="true" className="absolute inset-[7%] rounded-[3px] bg-primary" />}
      {state === CELL.CROSSED && <LuX aria-hidden="true" strokeWidth={2.4} className="size-[55%] text-text-tertiary" />}
      {cell === lastHintCell && (
        <span aria-hidden="true" className="absolute inset-0 animate-subtle-pulse bg-hint-text/25" />
      )}
    </button>
  );
}
