import { SAVED_GAME_KEY } from '@shared/config/accountStorage';
import { ownerScopedKey } from '@shared/lib/accountScope';
import { readAccountText, removeAccountItem, writeAccountText } from '@shared/lib/accountStorage';

export type SavedGameParser<Saved> = (raw: unknown) => Saved | null;

function parseText(text: string | null): unknown {
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const readSavedGame = <Saved>(key: string, parse: SavedGameParser<Saved>): Saved | null =>
  parse(parseText(readAccountText(key)));

export function writeSavedGame(key: string, saved: unknown): void {
  writeAccountText(key, JSON.stringify(saved));
}

export function clearSavedGame(key: string): void {
  removeAccountItem(key);
}

export function clearOwnerSavedGames(owner: string): void {
  Object.values(SAVED_GAME_KEY).forEach((key) => {
    try {
      window.localStorage.removeItem(ownerScopedKey(key, owner));
    } catch {
      return;
    }
  });
}
