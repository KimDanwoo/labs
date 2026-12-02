import { fetchSaveList, putSave } from '@features/account-sync/api/gameSaveApi';
import { resolveGuestChoice, runInitialSync } from '@features/account-sync/model/services/guestImport';
import { readLocalSlot, readMeta, readSlotMeta, writeMeta } from '@features/account-sync/model/services/slotStore';
import { countUnsentSlots, pullSaves, pushSlot } from '@features/account-sync/model/services/syncEngine';
import { registerSlotCodecs } from '@features/account-sync/model/store/slotCodecs';
import { setVerifiedOwner } from '@shared/lib/accountScope';
import type { SlotCodec, SlotSnapshot } from '@shared/lib/accountSlot';
import { claimSlot } from '@shared/lib/slotUse';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@features/account-sync/api/gameSaveApi', () => ({
  putSave: vi.fn(),
  fetchSaveList: vi.fn(),
  deleteGameData: vi.fn(),
}));

const OWNER = 'user-a';
const KEY = 'gostop:record';

const scoreOf = (snapshot: SlotSnapshot): number => Number((snapshot.values[KEY] as { played?: number })?.played ?? 0);

const codec: SlotCodec = {
  slot: 'gostop',
  keys: [KEY],
  untimedKeys: [],
  sanitize: (values) => (KEY in values ? { [KEY]: values[KEY] } : null),
  prefer: (local, server) => (scoreOf(local) > scoreOf(server) ? 'local' : 'server'),
};

const putMock = vi.mocked(putSave);
const listMock = vi.mocked(fetchSaveList);

function respond(data: unknown) {
  return Promise.resolve({ data, error: null }) as unknown as ReturnType<typeof putSave>;
}

function failWith(code: string) {
  return Promise.resolve({ data: null, error: { code } }) as unknown as ReturnType<typeof putSave>;
}

function listOf(generation: number, saves: unknown[]) {
  return respond({ owner: OWNER, generation, saves }) as unknown as ReturnType<typeof fetchSaveList>;
}

function save(version: number, played: number) {
  return {
    slot: 'gostop',
    version,
    data: { schema: 1, keys: { [KEY]: { played } } },
    saved_at: '2026-12-01T00:00:00Z',
  };
}

function writeAccount(played: number) {
  window.localStorage.setItem(`${KEY}:${OWNER}`, JSON.stringify({ played }));
}

function readAccount(): unknown {
  return JSON.parse(window.localStorage.getItem(`${KEY}:${OWNER}`) ?? 'null');
}

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
  registerSlotCodecs([codec]);
  setVerifiedOwner(OWNER);
  writeMeta(OWNER, { generation: 0, isInitialized: true, slots: {} });
});

describe('pushSlot', () => {
  it('saves a changed slot and remembers the synced version', async () => {
    writeAccount(3);
    putMock.mockReturnValueOnce(respond({ ok: true, version: 1 }));

    expect(await pushSlot(OWNER, codec)).toBe('done');
    expect(readSlotMeta(OWNER, 'gostop').version).toBe(1);
    expect(countUnsentSlots(OWNER)).toBe(0);
  });

  it('keeps a write made while the save was in flight as unsent', async () => {
    writeAccount(3);
    putMock.mockImplementationOnce(() => {
      writeAccount(4);
      return respond({ ok: true, version: 1 });
    });

    await pushSlot(OWNER, codec);

    expect(countUnsentSlots(OWNER)).toBe(1);
  });

  it('retries on top of the server version when this device played more', async () => {
    writeAccount(9);
    putMock
      .mockReturnValueOnce(respond({ ok: false, ...save(2, 5) }))
      .mockReturnValueOnce(respond({ ok: true, version: 3 }));

    expect(await pushSlot(OWNER, codec)).toBe('done');
    expect(putMock.mock.calls[1]?.[0].expectedVersion).toBe(2);
  });

  it('takes the server document when the server played more', async () => {
    writeAccount(1);
    putMock.mockReturnValueOnce(respond({ ok: false, ...save(2, 5) }));

    expect(await pushSlot(OWNER, codec)).toBe('done');
    expect(readAccount()).toEqual({ played: 5 });
  });

  it('does not replace a game that is open on screen', async () => {
    writeAccount(1);
    const release = claimSlot('gostop');
    putMock.mockReturnValueOnce(respond({ ok: false, ...save(2, 5) }));

    expect(await pushSlot(OWNER, codec)).toBe('pending');
    expect(readAccount()).toEqual({ played: 1 });
    release();
  });

  it('reports a deletion on another device', async () => {
    writeAccount(1);
    putMock.mockReturnValueOnce(failWith('FD002'));

    expect(await pushSlot(OWNER, codec)).toBe('reset');
  });

  it('does not send anything before the generation is known', async () => {
    writeMeta(OWNER, { generation: null, isInitialized: false, slots: {} });
    writeAccount(1);

    expect(await pushSlot(OWNER, codec)).toBe('pending');
    expect(putMock).not.toHaveBeenCalled();
  });
});

describe('unreadable server documents', () => {
  it('does not overwrite a server document this version cannot read', async () => {
    writeAccount(9);
    listMock.mockReturnValueOnce(
      listOf(0, [{ slot: 'gostop', version: 2, data: { schema: 2, keys: {} }, saved_at: null }]),
    );

    await pullSaves(OWNER);

    expect(await pushSlot(OWNER, codec)).toBe('pending');
    expect(putMock).not.toHaveBeenCalled();
  });

  it('holds the upload when a conflict returns an unreadable document', async () => {
    listMock.mockReturnValueOnce(listOf(0, []));
    await pullSaves(OWNER);
    writeAccount(9);
    putMock.mockReturnValueOnce(respond({ ok: false, version: 4, data: { schema: 2, keys: {} }, saved_at: null }));

    expect(await pushSlot(OWNER, codec)).toBe('pending');
    expect(putMock).toHaveBeenCalledTimes(1);
  });
});

describe('pullSaves', () => {
  it('replaces a clean slot with a newer server version', async () => {
    listMock.mockReturnValueOnce(listOf(0, [save(4, 7)]));

    expect(await pullSaves(OWNER)).toBe('done');
    expect(readAccount()).toEqual({ played: 7 });
    expect(countUnsentSlots(OWNER)).toBe(0);
  });

  it('asks for a reset when the server generation moved ahead', async () => {
    listMock.mockReturnValueOnce(listOf(1, []));

    expect(await pullSaves(OWNER)).toBe('reset');
  });

  it('ignores a list that belongs to another account', async () => {
    listMock.mockReturnValueOnce(respond({ owner: 'user-b', generation: 0, saves: [save(4, 7)] }) as never);

    expect(await pullSaves(OWNER)).toBe('failed');
    expect(readAccount()).toBeNull();
  });
});

describe('first sign-in', () => {
  beforeEach(() => writeMeta(OWNER, { generation: null, isInitialized: false, slots: {} }));

  it('uploads guest records when the account is empty and clears the guest copy', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ played: 2 }));
    listMock.mockReturnValueOnce(listOf(0, []));
    putMock.mockReturnValueOnce(respond({ ok: true, version: 1 }));

    expect(await runInitialSync(OWNER)).toBe('ready');
    expect(readAccount()).toEqual({ played: 2 });
    expect(readLocalSlot(null, codec).isEmpty).toBe(true);
    expect(readMeta(OWNER).isInitialized).toBe(true);
  });

  it('asks which records to keep when both sides have records', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ played: 2 }));
    listMock.mockReturnValueOnce(listOf(0, [save(3, 8)]));

    expect(await runInitialSync(OWNER)).toBe('choose');
    expect(readMeta(OWNER).isInitialized).toBe(false);
  });

  it('overwrites the account with this device when chosen', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ played: 2 }));
    listMock.mockReturnValueOnce(listOf(0, [save(3, 8)]));
    putMock.mockReturnValueOnce(respond({ ok: true, version: 4 }));

    expect(await resolveGuestChoice(OWNER, 'device')).toBe(true);
    expect(putMock.mock.calls[0]?.[0].expectedVersion).toBe(3);
    expect(readAccount()).toEqual({ played: 2 });
    expect(readLocalSlot(null, codec).isEmpty).toBe(true);
  });

  it('keeps this device when chosen even if a conflict would pick the server', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ played: 2 }));
    listMock.mockReturnValueOnce(listOf(0, [save(3, 8)]));
    putMock
      .mockReturnValueOnce(respond({ ok: false, ...save(4, 9) }))
      .mockReturnValueOnce(respond({ ok: true, version: 5 }));

    await resolveGuestChoice(OWNER, 'device');

    expect(putMock.mock.calls[1]?.[0].expectedVersion).toBe(4);
    expect(readAccount()).toEqual({ played: 2 });
  });

  it('asks again later when a guest record exists but the account document is unreadable', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ played: 2 }));
    listMock.mockReturnValueOnce(
      listOf(0, [{ slot: 'gostop', version: 2, data: { schema: 2, keys: {} }, saved_at: null }]),
    );

    expect(await runInitialSync(OWNER)).toBe('choose');
  });

  it('keeps the account records and drops the guest copy when chosen', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ played: 2 }));
    listMock.mockReturnValueOnce(listOf(0, [save(3, 8)]));

    expect(await resolveGuestChoice(OWNER, 'account')).toBe(true);
    expect(readAccount()).toEqual({ played: 8 });
    expect(readLocalSlot(null, codec).isEmpty).toBe(true);
    expect(putMock).not.toHaveBeenCalled();
  });
});
