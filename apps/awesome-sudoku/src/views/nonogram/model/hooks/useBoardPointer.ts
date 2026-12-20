import { MARK_MODE, POINTER_BUTTON } from '@views/nonogram/config/board';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';
import { useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react';

type GridPointerEvent = PointerEvent<HTMLDivElement>;

export interface BoardPointer {
  onPointerDown: (event: GridPointerEvent) => void;
  onPointerMove: (event: GridPointerEvent) => void;
  onPointerUp: (event: GridPointerEvent) => void;
  onPointerCancel: (event: GridPointerEvent) => void;
  onPointerLeave: () => void;
  onContextMenu: (event: MouseEvent<HTMLDivElement>) => void;
}

const cellAt = (grid: HTMLDivElement | null, clientX: number, clientY: number): number | null => {
  const target = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-cell]');
  const isInGrid = grid !== null && target !== null && target !== undefined && grid.contains(target);
  return isInGrid ? Number(target.dataset.cell) : null;
};

export const useBoardPointer = (
  gridRef: RefObject<HTMLDivElement | null>,
  onHover: (cell: number | null) => void,
): BoardPointer => {
  const game = useNonogramContext();
  const pointerId = useRef<number | null>(null);

  const isOwned = (event: GridPointerEvent): boolean => pointerId.current === event.pointerId;

  const onPointerDown = (event: GridPointerEvent): void => {
    const cell = cellAt(gridRef.current, event.clientX, event.clientY);
    const canStart = event.isPrimary && game.isPlaying && pointerId.current === null;
    if (!canStart) return;
    if (cell === null) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerId.current = event.pointerId;
    const mode = event.button === POINTER_BUTTON.SECONDARY ? MARK_MODE.CROSS : game.mode;
    game.beginStroke(cell, mode);
  };

  const onPointerMove = (event: GridPointerEvent): void => {
    const cell = cellAt(gridRef.current, event.clientX, event.clientY);
    if (event.pointerType === 'mouse') onHover(cell);
    const isStroking = isOwned(event) && cell !== null;
    if (isStroking) game.strokeTo(cell);
  };

  const onPointerUp = (event: GridPointerEvent): void => {
    if (!isOwned(event)) return;
    pointerId.current = null;
    game.endStroke();
  };

  const onPointerCancel = (event: GridPointerEvent): void => {
    if (!isOwned(event)) return;
    pointerId.current = null;
    game.cancelStroke();
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onPointerLeave: () => onHover(null),
    onContextMenu: (event) => event.preventDefault(),
  };
};
