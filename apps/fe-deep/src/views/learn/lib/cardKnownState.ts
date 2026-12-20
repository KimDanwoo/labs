import { KNOWN_STATE, type KnownState } from '@entities/progress';

const STORED_KNOWN_STATES: readonly KnownState[] = [KNOWN_STATE.known, KNOWN_STATE.recheck];

export function cardKnownState(storedState: KnownState, isKnownChecked: boolean, isKnownTouched: boolean): KnownState {
  if (!isKnownTouched) return storedState;
  return isKnownChecked ? KNOWN_STATE.known : KNOWN_STATE.unknown;
}

export function isStoredKnown(storedState: KnownState): boolean {
  return STORED_KNOWN_STATES.includes(storedState);
}
