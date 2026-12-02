import { readAccountText, writeAccountText } from '@shared/lib/accountStorage';
import { ACCOUNT_KEYS } from '@views/gostop/config/storage';

type Listener = () => void;

const listeners = new Set<Listener>();

export const isPlainObject = (raw: unknown): raw is Record<string, unknown> =>
  typeof raw === 'object' && raw !== null && !Array.isArray(raw);

const isAccountKey = (key: string): boolean => ACCOUNT_KEYS.includes(key);

export function readStoredText(key: string): string | null {
  if (isAccountKey(key)) return readAccountText(key);
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function parseStoredText(text: string | null): unknown {
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const readStored = (key: string): unknown => parseStoredText(readStoredText(key));

function writeText(key: string, text: string): void {
  if (isAccountKey(key)) {
    writeAccountText(key, text);
    return;
  }
  try {
    window.localStorage.setItem(key, text);
  } catch {
    return;
  }
}

export function writeStored(key: string, value: unknown): void {
  writeText(key, JSON.stringify(value));
  listeners.forEach((listener) => listener());
}

export function subscribeStored(listener: Listener): () => void {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}
