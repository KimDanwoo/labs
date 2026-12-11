import { SAVED_GAME_KEY } from '@shared/config/accountStorage';
import { ownerScopedKey } from '@shared/lib/accountScope';
import { clearOwnerSavedGames } from '@shared/lib/savedGame';
import { beforeEach, describe, expect, it } from 'vitest';

const KEYS = Object.values(SAVED_GAME_KEY);

const storedKeys = (owner: string | null): (string | null)[] =>
  KEYS.map((key) => window.localStorage.getItem(ownerScopedKey(key, owner)));

beforeEach(() => {
  window.localStorage.clear();
  [null, 'owner-a', 'owner-b'].forEach((owner) =>
    KEYS.forEach((key) => window.localStorage.setItem(ownerScopedKey(key, owner), '{}')),
  );
});

describe('계정의 하던 판 지우기', () => {
  it('그 계정의 저장만 지우고 다른 계정과 게스트 저장은 남긴다', () => {
    clearOwnerSavedGames('owner-a');
    expect(storedKeys('owner-a').every((value) => value === null)).toBe(true);
    expect(storedKeys('owner-b').every((value) => value === '{}')).toBe(true);
    expect(storedKeys(null).every((value) => value === '{}')).toBe(true);
  });
});
