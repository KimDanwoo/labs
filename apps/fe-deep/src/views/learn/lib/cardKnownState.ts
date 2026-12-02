import { KNOWN_STATE, type KnownState } from '@entities/progress';

export function cardKnownState(storedState: KnownState, isKnownChecked: boolean, isKnownTouched: boolean): KnownState {
  if (!isKnownTouched) return storedState;
  return isKnownChecked ? KNOWN_STATE.known : KNOWN_STATE.unknown;
}
