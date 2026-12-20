import { isPlainObject } from '@shared/lib/plainObject';
import { CELL_COUNT, STONE } from '@views/gomoku/config/board';
import type { GameState, SavedGomoku, Stone } from '@views/gomoku/model/types/gomoku';

const PLAYER_STONES: readonly unknown[] = [STONE.BLACK, STONE.WHITE];

const isStone = (value: unknown): value is Stone => PLAYER_STONES.includes(value);
const isMoveList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.length <= CELL_COUNT && value.every((cell) => Number.isInteger(cell));

export function parseSavedGomoku(raw: unknown): SavedGomoku | null {
  if (!isPlainObject(raw)) return null;
  const { playerStone, moves } = raw;
  const isValid = isStone(playerStone) && isMoveList(moves);
  return isValid ? { playerStone, moves } : null;
}

export function savedGomokuOf({ playerStone, moves, winLine }: GameState): SavedGomoku | null {
  const isUnfinished = moves.length > 0 && winLine === null && moves.length < CELL_COUNT;
  return isUnfinished ? { playerStone, moves } : null;
}
