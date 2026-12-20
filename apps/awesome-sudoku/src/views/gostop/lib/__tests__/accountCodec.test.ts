import { gostopAccountCodec } from '@views/gostop/lib/accountCodec';
import { describe, expect, it } from 'vitest';

const record = (played: number) => ({
  'gostop:record': { played, wins: 0, losses: 0, draws: 0, streak: 0, bestPoints: 0, lastGameId: null },
});

describe('gostopAccountCodec', () => {
  it('keeps the side that played more games', () => {
    const local = { values: record(3), editedAt: '2026-12-01T00:00:00Z' };
    const server = { values: record(5), editedAt: '2026-11-01T00:00:00Z' };

    expect(gostopAccountCodec.prefer(local, server)).toBe('server');
    expect(gostopAccountCodec.prefer(server, local)).toBe('local');
  });

  it('breaks a tie with the later edit', () => {
    const local = { values: record(3), editedAt: '2026-12-02T00:00:00Z' };
    const server = { values: record(3), editedAt: '2026-12-01T00:00:00Z' };

    expect(gostopAccountCodec.prefer(local, server)).toBe('local');
  });

  it('keeps only the synced keys and normalizes them', () => {
    const values = gostopAccountCodec.sanitize({ 'gostop:record': 'broken', 'gostop:settings': { level: 1 } });

    expect(Object.keys(values ?? {})).toEqual(['gostop:record']);
    expect(values?.['gostop:record']).toMatchObject({ played: 0 });
  });
});
