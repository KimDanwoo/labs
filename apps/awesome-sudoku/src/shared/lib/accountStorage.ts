import { notifyLocalWrite, scopedKey } from '@shared/lib/accountScope';
import { createJSONStorage } from 'jotai/utils';

function readText(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readAccountText(base: string): string | null {
  return readText(scopedKey(base));
}

export function writeAccountText(base: string, text: string): void {
  try {
    window.localStorage.setItem(scopedKey(base), text);
  } catch {
    return;
  }
  notifyLocalWrite(base);
}

export function removeAccountItem(base: string): void {
  try {
    window.localStorage.removeItem(scopedKey(base));
  } catch {
    return;
  }
  notifyLocalWrite(base);
}

function subscribeAccountItem(base: string, callback: (text: string | null) => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    const isSameItem = event.key === scopedKey(base);
    if (isSameItem) callback(event.newValue);
  };
  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}

const accountStringStorage = {
  getItem: readAccountText,
  setItem: writeAccountText,
  removeItem: removeAccountItem,
  subscribe: subscribeAccountItem,
};

export function createAccountStorage<Value>() {
  return createJSONStorage<Value>(() => accountStringStorage);
}
