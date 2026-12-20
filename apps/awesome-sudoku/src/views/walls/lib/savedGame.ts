import { isPlainObject } from '@shared/lib/plainObject';
import { EDGE_COUNT } from '@views/walls/config/board';
import type { Move } from '@views/walls/model/types/walls';

const isMove = (raw: unknown): raw is Move => {
  if (!isPlainObject(raw)) return false;
  const { pawn, to, edge } = raw;
  return [pawn, to, edge].every((value) => Number.isInteger(value));
};

export const parseSavedWalls = (raw: unknown): readonly Move[] | null => {
  const isValid = Array.isArray(raw) && raw.length <= EDGE_COUNT && raw.every(isMove);
  return isValid ? raw : null;
};

export const savedWallsOf = (moves: readonly Move[], isOver: boolean): readonly Move[] | null => {
  const isUnfinished = moves.length > 0 && !isOver;
  return isUnfinished ? moves : null;
};
