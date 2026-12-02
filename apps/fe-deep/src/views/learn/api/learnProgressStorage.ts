import { LEARN_PROGRESS_CHANGED_EVENT, STORAGE_KEYS } from '@shared/config/storageKeys';
import { readStorage, removeStorage, writeStorage } from '@shared/lib/browserStorage';

import { parseLearnProgress, type LearnProgress } from '@views/learn/lib/learnProgress';

function notifyLearnProgressChanged(): void {
  window.dispatchEvent(new Event(LEARN_PROGRESS_CHANGED_EVENT));
}

export function readLearnProgressRaw(): string | null {
  return readStorage(STORAGE_KEYS.LEARN_PROGRESS);
}

export function readLearnProgress(): LearnProgress | null {
  return parseLearnProgress(readLearnProgressRaw());
}

export function saveLearnProgress(progress: LearnProgress): void {
  try {
    writeStorage(STORAGE_KEYS.LEARN_PROGRESS, JSON.stringify(progress));
  } catch {
    return;
  }
  notifyLearnProgressChanged();
}

export function clearLearnProgress(): void {
  removeStorage(STORAGE_KEYS.LEARN_PROGRESS);
  notifyLearnProgressChanged();
}

export function subscribeLearnProgress(listener: () => void): () => void {
  window.addEventListener(LEARN_PROGRESS_CHANGED_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(LEARN_PROGRESS_CHANGED_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}
