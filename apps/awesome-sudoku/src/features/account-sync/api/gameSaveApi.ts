import { DOC_SCHEMA } from '@features/account-sync/config/sync';
import type { GameSlot, SlotValues } from '@shared/lib/accountSlot';

import { createLabBrowserClient } from '@repo/supabase/browser';

export interface PutSaveInput {
  owner: string;
  generation: number;
  slot: GameSlot;
  expectedVersion: number;
  values: SlotValues;
  editedAt: string | null;
}

function gameRpc() {
  return createLabBrowserClient().schema('game');
}

export function fetchSaveList(owner: string) {
  return gameRpc().rpc('list_saves', { expected_user: owner });
}

export function putSave(input: PutSaveInput) {
  return gameRpc().rpc('put_save', {
    expected_user: input.owner,
    expected_generation: input.generation,
    save_slot: input.slot,
    expected_version: input.expectedVersion,
    save_data: { schema: DOC_SCHEMA, keys: input.values },
    client_saved_at: input.editedAt ?? new Date().toISOString(),
  });
}

export function deleteGameData(owner: string) {
  return gameRpc().rpc('delete_my_data', { expected_user: owner });
}
