import type { GameSlot, SlotCodec } from '@shared/lib/accountSlot';

let registered: readonly SlotCodec[] = [];

export function registerSlotCodecs(codecs: readonly SlotCodec[]): void {
  registered = codecs;
}

export function listSlotCodecs(): readonly SlotCodec[] {
  return registered;
}

export function findSlotCodec(slot: GameSlot): SlotCodec | undefined {
  return registered.find((codec) => codec.slot === slot);
}

export function findCodecByKey(key: string): SlotCodec | undefined {
  return registered.find((codec) => codec.keys.includes(key));
}
