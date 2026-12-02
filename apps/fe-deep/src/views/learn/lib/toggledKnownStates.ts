import type { KnownState } from '@entities/progress';

export function toggledKnownStates(states: readonly KnownState[], value: KnownState): KnownState[] {
  if (!states.includes(value)) return [...states, value];

  const remaining = states.filter((state) => state !== value);
  const hasRemaining = remaining.length > 0;
  return hasRemaining ? remaining : [...states];
}
