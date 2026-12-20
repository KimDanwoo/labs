import { ARROW_STEP } from '@views/nonogram/config/board';
import { isArrowKey, movedCell } from '@views/nonogram/lib/cellFrame';
import { useBoardPointer } from '@views/nonogram/model/hooks/useBoardPointer';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';
import { BoardCell } from '@views/nonogram/ui/BoardCell';
import { useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

interface BoardCellsProps {
  activeCell: number | null;
  onActiveChange: (cell: number | null) => void;
}

export function BoardCells({ activeCell, onActiveChange }: BoardCellsProps) {
  const { boardSize } = useNonogramContext();
  const gridRef = useRef<HTMLDivElement>(null);
  const [focusCell, setFocusCell] = useState(0);
  const pointer = useBoardPointer(gridRef, onActiveChange);
  const cellCount = boardSize * boardSize;
  const focusable = Math.min(focusCell, cellCount - 1);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isArrowKey(event.key)) return;
    event.preventDefault();
    const next = movedCell(focusable, boardSize, ARROW_STEP[event.key]);
    setFocusCell(next);
    onActiveChange(next);
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`)?.focus();
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    const cell = event.target instanceof HTMLElement ? Number(event.target.dataset.cell) : Number.NaN;
    if (Number.isInteger(cell)) onActiveChange(cell);
  };

  return (
    <div
      ref={gridRef}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={() => onActiveChange(null)}
      style={{ gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))` }}
      className="grid touch-none overflow-hidden rounded-md border-2 border-text-secondary select-none"
      {...pointer}
    >
      {Array.from({ length: cellCount }, (_, cell) => (
        <BoardCell key={cell} cell={cell} activeCell={activeCell} focusCell={focusable} />
      ))}
    </div>
  );
}
