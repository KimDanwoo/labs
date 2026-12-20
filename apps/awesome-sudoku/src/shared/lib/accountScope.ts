import { ACCOUNT_MARKER_KEY, LOCAL_WRITE_EVENT } from '@shared/config/accountStorage';

const UNRESOLVED = Symbol('unresolved');

let verifiedOwner: string | null | typeof UNRESOLVED = UNRESOLVED;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function readMarker(): string | null {
  try {
    return window.localStorage.getItem(ACCOUNT_MARKER_KEY);
  } catch {
    return null;
  }
}

export function activeOwnerId(): string | null {
  if (verifiedOwner !== UNRESOLVED) return verifiedOwner;
  if (!isBrowser()) return null;
  return readMarker();
}

export function markedOwnerId(): string | null {
  return isBrowser() ? readMarker() : null;
}

export function ownerScopedKey(base: string, ownerId: string | null): string {
  return ownerId ? `${base}:${ownerId}` : base;
}

export function scopedKey(base: string): string {
  return ownerScopedKey(base, activeOwnerId());
}

export function setVerifiedOwner(ownerId: string | null): void {
  verifiedOwner = ownerId;
  try {
    if (ownerId) window.localStorage.setItem(ACCOUNT_MARKER_KEY, ownerId);
    else window.localStorage.removeItem(ACCOUNT_MARKER_KEY);
  } catch {
    return;
  }
}

export function notifyLocalWrite(base: string): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent<string>(LOCAL_WRITE_EVENT, { detail: base }));
}

export function subscribeLocalWrite(listener: (base: string) => void): () => void {
  const handleWrite = (event: Event) => {
    const isWriteEvent = event instanceof CustomEvent && typeof event.detail === 'string';
    if (isWriteEvent) listener(event.detail);
  };
  window.addEventListener(LOCAL_WRITE_EVENT, handleWrite);
  return () => window.removeEventListener(LOCAL_WRITE_EVENT, handleWrite);
}
