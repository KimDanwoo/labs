import type { GAME_SLOT } from '@shared/config/accountStorage';

export type GameSlot = (typeof GAME_SLOT)[keyof typeof GAME_SLOT];
export type SlotValues = Record<string, unknown>;
export type SlotWinner = 'local' | 'server';

export interface SlotSnapshot {
  values: SlotValues;
  editedAt: string | null;
}

export interface SlotCodec {
  slot: GameSlot;
  keys: readonly string[];
  untimedKeys: readonly string[];
  sanitize: (values: SlotValues) => SlotValues | null;
  prefer: (local: SlotSnapshot, server: SlotSnapshot) => SlotWinner;
}

export function laterEdit(local: SlotSnapshot, server: SlotSnapshot): SlotWinner {
  const localTime = Date.parse(local.editedAt ?? '') || 0;
  const serverTime = Date.parse(server.editedAt ?? '') || 0;
  return localTime > serverTime ? 'local' : 'server';
}
