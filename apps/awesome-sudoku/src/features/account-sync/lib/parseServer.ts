import { DOC_SCHEMA } from '@features/account-sync/config/sync';
import type { PutResult, SaveList, ServerSave } from '@features/account-sync/model/types/sync';
import type { SlotCodec } from '@shared/lib/accountSlot';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isVersion = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

function readKeys(data: unknown): Record<string, unknown> | null {
  if (!isRecord(data)) return null;
  if (data.schema !== DOC_SCHEMA) return null;
  return isRecord(data.keys) ? data.keys : null;
}

function readSavedAt(raw: Record<string, unknown>): string | null {
  return typeof raw.saved_at === 'string' ? raw.saved_at : null;
}

function parseSave(raw: unknown, codecs: readonly SlotCodec[]): ServerSave | null {
  if (!isRecord(raw)) return null;
  if (!isVersion(raw.version)) return null;
  const codec = codecs.find((item) => item.slot === raw.slot);
  const keys = readKeys(raw.data);
  if (!codec) return null;
  const values = keys ? codec.sanitize(keys) : null;
  if (!values) return null;
  return { slot: codec.slot, version: raw.version, values, savedAt: readSavedAt(raw) };
}

export function parseSaveList(raw: unknown, codecs: readonly SlotCodec[]): SaveList | null {
  const hasShape =
    isRecord(raw) && typeof raw.owner === 'string' && isVersion(raw.generation) && Array.isArray(raw.saves);
  if (!hasShape) return null;
  const items = raw.saves as unknown[];
  const saves = items.map((item) => parseSave(item, codecs)).filter((item): item is ServerSave => item !== null);
  const knownSlots = codecs.map((codec) => codec.slot);
  const listedSlots = items.map((item) => (isRecord(item) ? item.slot : null));
  const unreadable = knownSlots.filter(
    (slot) => listedSlots.includes(slot) && !saves.some((save) => save.slot === slot),
  );
  return { owner: String(raw.owner), generation: Number(raw.generation), saves, unreadable };
}

export function parsePutResult(raw: unknown, codec: SlotCodec): PutResult | null {
  const hasShape = isRecord(raw) && typeof raw.ok === 'boolean' && isVersion(raw.version);
  if (!hasShape) return null;
  const version = Number(raw.version);
  if (raw.ok) return { isSaved: true, version };
  const save = parseSave({ slot: codec.slot, version, data: raw.data, saved_at: raw.saved_at }, [codec]);
  const isEmptyServer = version === 0;
  return { isSaved: false, version, save: isEmptyServer ? null : save };
}
