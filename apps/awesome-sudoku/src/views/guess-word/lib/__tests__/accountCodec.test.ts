import { GUESS_STORAGE_KEY } from '@views/guess-word/config/game';
import { guessWordAccountCodec } from '@views/guess-word/lib/accountCodec';
import { describe, expect, it } from 'vitest';

const guess = (word: string, order: number) => ({ word, similarity: 10, rank: null, order });

const snapshot = (day: number, status: string, words: string[], editedAt = '2026-12-01T00:00:00Z') => ({
  values: {
    [GUESS_STORAGE_KEY]: { day, status, answer: null, guesses: words.map((word, index) => guess(word, index + 1)) },
  },
  editedAt,
});

describe('guessWordAccountCodec', () => {
  it('keeps the later day', () => {
    expect(guessWordAccountCodec.prefer(snapshot(10, 'playing', ['a']), snapshot(9, 'solved', ['a', 'b']))).toBe(
      'local',
    );
  });

  it('keeps the solved record on the same day', () => {
    expect(guessWordAccountCodec.prefer(snapshot(10, 'playing', ['a', 'b']), snapshot(10, 'solved', ['a']))).toBe(
      'server',
    );
  });

  it('keeps the record with more guesses when neither is solved', () => {
    expect(guessWordAccountCodec.prefer(snapshot(10, 'playing', ['a', 'b']), snapshot(10, 'playing', ['a']))).toBe(
      'local',
    );
  });

  it('rejects a record without a day', () => {
    expect(guessWordAccountCodec.sanitize({ [GUESS_STORAGE_KEY]: { guesses: [] } })).toBeNull();
  });
});
