'use client';

import { clearSavedGame, readSavedGame, writeSavedGame, type SavedGameParser } from '@shared/lib/savedGame';
import { useEffect, useRef } from 'react';

interface SavedGameOptions<Saved> {
  key: string;
  parse: SavedGameParser<Saved>;
  restore: (saved: Saved) => void;
  snapshot: Saved | null;
}

export const useSavedGame = <Saved>({ key, parse, restore, snapshot }: SavedGameOptions<Saved>): void => {
  const hasRestoredRef = useRef(false);

  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;
    const saved = readSavedGame(key, parse);
    if (saved !== null) restore(saved);
  }, [key, parse, restore]);

  useEffect(() => {
    if (snapshot === null) {
      clearSavedGame(key);
      return;
    }
    writeSavedGame(key, snapshot);
  }, [key, snapshot]);
};
