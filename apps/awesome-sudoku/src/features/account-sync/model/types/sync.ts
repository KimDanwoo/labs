import type { GUEST_CHOICE, SYNC_PHASE } from '@features/account-sync/config/sync';
import type { GameSlot, SlotValues } from '@shared/lib/accountSlot';

export type GuestChoice = (typeof GUEST_CHOICE)[keyof typeof GUEST_CHOICE];
export type SyncPhase = (typeof SYNC_PHASE)[keyof typeof SYNC_PHASE];

export interface SlotMeta {
  version: number;
  syncedHash: string | null;
}

export interface AccountMeta {
  generation: number | null;
  isInitialized: boolean;
  slots: Partial<Record<GameSlot, SlotMeta>>;
}

export interface ServerSave {
  slot: GameSlot;
  version: number;
  values: SlotValues;
  savedAt: string | null;
}

export interface SaveList {
  owner: string;
  generation: number;
  saves: ServerSave[];
  unreadable: GameSlot[];
}

export type PutResult =
  { isSaved: true; version: number } | { isSaved: false; version: number; save: ServerSave | null };

export interface LocalSlot {
  values: SlotValues;
  hash: string;
  isEmpty: boolean;
}
