import type { CustomSet } from '@entities/custom-set';

export function selectedCustomSetId(sets: readonly CustomSet[], requestedId: string | null): string | null {
  const hasRequested = sets.some((set) => set.id === requestedId);
  if (hasRequested) return requestedId;
  return sets[0]?.id ?? null;
}
