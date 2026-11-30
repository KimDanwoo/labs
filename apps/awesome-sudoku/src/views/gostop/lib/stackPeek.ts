import {
  PEEK_ANCHOR,
  PEEK_DEFAULT_ANCHOR,
  PEEK_TOGGLE_ATTRIBUTE,
  STACK_PEEK_COPY,
} from '@views/gostop/config/stackPeek';
import { stackMarkIds } from '@views/gostop/lib/stackMarks';
import { cardLabel } from '@views/gostop/lib/view';
import type { FloorChoice } from '@views/gostop/model/types/gostop';
import type { PeekAnchor, PeekBoard, PeekedStack } from '@views/gostop/model/types/stackPeek';

export const peekBoardKey = ({ floor, myHand, rivalHandCount }: PeekBoard): string =>
  `${floor.join('.')}|${myHand.length}|${rivalHandCount}`;

export function isPeekableStack(
  ids: readonly number[],
  gathering: ReadonlySet<number>,
  choice: FloorChoice | null,
): boolean {
  const isChoosing = choice !== null;
  if (isChoosing) return false;
  return stackMarkIds(ids, gathering, choice).length > 0;
}

export function openPeekMonth(peeked: PeekedStack | null, boardKey: string, isChoosing: boolean): number | null {
  if (peeked === null) return null;
  const isStale = peeked.boardKey !== boardKey;
  const isClosed = isStale || isChoosing;
  return isClosed ? null : peeked.month;
}

export const peekAnchorOf = (month: number | undefined): PeekAnchor =>
  (month === undefined ? undefined : PEEK_ANCHOR[month]) ?? PEEK_DEFAULT_ANCHOR;

export const peekToggleLabel = (month: number, count: number): string =>
  `${month}월 ${STACK_PEEK_COPY.stack} ${count}장 ${STACK_PEEK_COPY.open}`;

export const peekCardsLabel = (month: number, ids: readonly number[]): string =>
  `${month}월 ${STACK_PEEK_COPY.cards}: ${ids.map(cardLabel).join(', ')}`;

export const peekCardOffset = (index: number, count: number): number => (count - 1) / 2 - index;

export const isPeekToggleTarget = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(`[${PEEK_TOGGLE_ATTRIBUTE}]`) !== null;
