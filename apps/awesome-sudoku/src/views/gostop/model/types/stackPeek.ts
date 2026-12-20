export type PeekRow = 'top' | 'bottom';

export type PeekSide = 'start' | 'end';

export interface PeekAnchor {
  row: PeekRow;
  side: PeekSide;
}

export interface PeekedStack {
  month: number;
  ids: readonly number[];
  boardKey: string;
}

export interface PeekBoard {
  floor: readonly number[];
  myHand: readonly number[];
  rivalHandCount: number;
}
