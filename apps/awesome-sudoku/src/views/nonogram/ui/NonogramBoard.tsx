import { GAME_BOARD_SIZE } from '@shared/config/gameLayout';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';
import { BoardCells } from '@views/nonogram/ui/BoardCells';
import { ColumnClues } from '@views/nonogram/ui/ColumnClues';
import { RowClues } from '@views/nonogram/ui/RowClues';
import { useState } from 'react';

export function NonogramBoard() {
  const { boardSize } = useNonogramContext();
  const [activeCell, setActiveCell] = useState<number | null>(null);

  return (
    <div className={GAME_BOARD_SIZE}>
      <div
        role="group"
        aria-label={NONOGRAM_COPY.boardLabel(boardSize)}
        className="grid grid-cols-[auto_minmax(0,1fr)] rounded-[20px] bg-face p-3 sm:p-5"
      >
        <span aria-hidden="true" />
        <ColumnClues activeCell={activeCell} />
        <RowClues activeCell={activeCell} />
        <BoardCells activeCell={activeCell} onActiveChange={setActiveCell} />
      </div>
    </div>
  );
}
