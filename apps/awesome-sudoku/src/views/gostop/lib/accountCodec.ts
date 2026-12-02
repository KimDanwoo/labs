import { GAME_SLOT } from '@shared/config/accountStorage';
import {
  laterEdit,
  type SlotCodec,
  type SlotSnapshot,
  type SlotValues,
  type SlotWinner,
} from '@shared/lib/accountSlot';
import { ACCOUNT_KEYS, STORAGE_KEY } from '@views/gostop/config/storage';
import { parseWallet } from '@views/gostop/lib/money';
import { parseRecord } from '@views/gostop/lib/record';
import { isPlainObject } from '@views/gostop/lib/storage';
import { parseStory } from '@views/gostop/lib/story';

const PARSERS: Record<string, (raw: unknown) => unknown> = {
  [STORAGE_KEY.RECORD]: parseRecord,
  [STORAGE_KEY.WALLET]: parseWallet,
  [STORAGE_KEY.STORY]: parseStory,
};

function sanitize(values: SlotValues): SlotValues | null {
  const entries = ACCOUNT_KEYS.filter((key) => key in values).map((key) => [key, PARSERS[key]?.(values[key])]);
  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

function playedGames(snapshot: SlotSnapshot): number {
  const record = snapshot.values[STORAGE_KEY.RECORD];
  const isRecord = isPlainObject(record);
  return isRecord ? parseRecord(record).played : 0;
}

function prefer(local: SlotSnapshot, server: SlotSnapshot): SlotWinner {
  const localPlayed = playedGames(local);
  const serverPlayed = playedGames(server);
  if (localPlayed !== serverPlayed) return localPlayed > serverPlayed ? 'local' : 'server';
  return laterEdit(local, server);
}

export const gostopAccountCodec: SlotCodec = {
  slot: GAME_SLOT.GOSTOP,
  keys: ACCOUNT_KEYS,
  untimedKeys: [],
  sanitize,
  prefer,
};
