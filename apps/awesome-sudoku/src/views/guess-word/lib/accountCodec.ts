import { GAME_SLOT } from '@shared/config/accountStorage';
import {
  laterEdit,
  type SlotCodec,
  type SlotSnapshot,
  type SlotValues,
  type SlotWinner,
} from '@shared/lib/accountSlot';
import { GUESS_STATUS, GUESS_STORAGE_KEY } from '@views/guess-word/config/game';
import { parseRecord, storedDay } from '@views/guess-word/lib/guessRecord';
import type { GuessRecord } from '@views/guess-word/model/types/guessWord';

function readRecord(values: SlotValues): GuessRecord | null {
  const raw = values[GUESS_STORAGE_KEY];
  const day = storedDay(raw);
  return day === null ? null : parseRecord(raw, day);
}

function sanitize(values: SlotValues): SlotValues | null {
  const record = readRecord(values);
  return record ? { [GUESS_STORAGE_KEY]: record } : null;
}

function progressOf(record: GuessRecord | null): readonly number[] {
  if (!record) return [-1, 0, 0];
  const isSolved = record.status === GUESS_STATUS.SOLVED;
  return [record.day, isSolved ? 1 : 0, record.guesses.length];
}

function compareProgress(local: readonly number[], server: readonly number[]): number {
  const index = local.findIndex((value, position) => value !== server[position]);
  return index < 0 ? 0 : (local[index] ?? 0) - (server[index] ?? 0);
}

function prefer(local: SlotSnapshot, server: SlotSnapshot): SlotWinner {
  const difference = compareProgress(progressOf(readRecord(local.values)), progressOf(readRecord(server.values)));
  if (difference === 0) return laterEdit(local, server);
  return difference > 0 ? 'local' : 'server';
}

export const guessWordAccountCodec: SlotCodec = {
  slot: GAME_SLOT.GUESS_WORD,
  keys: [GUESS_STORAGE_KEY],
  untimedKeys: [],
  sanitize,
  prefer,
};
