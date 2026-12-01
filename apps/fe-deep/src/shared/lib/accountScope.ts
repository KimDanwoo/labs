import { DATA_CHANGED_EVENT, STORAGE_KEYS } from '@shared/config/storageKeys';
import { readStorage, removeStorage, writeStorage } from '@shared/lib/browserStorage';

const UNRESOLVED = Symbol('unresolved');

let verifiedOwner: string | null | typeof UNRESOLVED = UNRESOLVED;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function dispatchAppEvent(name: string): void {
  const canDispatch = isBrowser() && typeof window.dispatchEvent === 'function';
  if (canDispatch) window.dispatchEvent(new Event(name));
}

export function activeOwnerId(): string | null {
  if (verifiedOwner !== UNRESOLVED) return verifiedOwner;
  if (!isBrowser()) return null;
  return readStorage(STORAGE_KEYS.ACCOUNT);
}

export function isAccountVerified(): boolean {
  return verifiedOwner !== UNRESOLVED;
}

export function ownerScopedKey(base: string, ownerId: string | null): string {
  return ownerId ? `${base}:${ownerId}` : base;
}

export function scopedKey(base: string): string {
  return ownerScopedKey(base, activeOwnerId());
}

export function emitDataChanged(): void {
  dispatchAppEvent(DATA_CHANGED_EVENT);
}

export function subscribeDataChanged(listener: () => void): () => void {
  window.addEventListener(DATA_CHANGED_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(DATA_CHANGED_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

export function setVerifiedOwner(ownerId: string | null): void {
  const previous = activeOwnerId();
  verifiedOwner = ownerId;
  if (ownerId) writeStorage(STORAGE_KEYS.ACCOUNT, ownerId);
  else removeStorage(STORAGE_KEYS.ACCOUNT);
  if (previous !== ownerId) emitDataChanged();
}
